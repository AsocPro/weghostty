// Build verification module for weghostty
//
// Runs pnpm install and pnpm build in a containerized environment,
// verifies ghostty-vt.wasm exists, and exports the build directory.

package main

import (
	"context"
	"dagger/ci/internal/dagger"
)

type Ci struct{}

// base returns the shared base container used by build and prod-deps stages
func (m *Ci) base(source *dagger.Directory) *dagger.Container {
	return dag.Container().
		From("node:20-alpine").
		WithExec([]string{"apk", "add", "-U", "build-base", "python3", "py3-setuptools", "make", "g++", "git"}).
		WithExec([]string{"npm", "install", "-g", "pnpm@latest"}).
		WithDirectory("/usr/src/app", source).
		WithWorkdir("/usr/src/app")
}

// Build installs dependencies and builds the project
func (m *Ci) Build(ctx context.Context, source *dagger.Directory) (*dagger.Directory, error) {
	ctr := m.base(source).
		WithExec([]string{"pnpm", "install", "--no-frozen-lockfile"}).
		WithExec([]string{"pnpm", "run", "build"})

	// Verify WASM file was copied
	ctr = ctr.WithExec([]string{"test", "-f", "build/client/ghostty-vt.wasm"})

	return ctr.Directory("/usr/src/app/build"), nil
}

// Container builds the full production container image
func (m *Ci) Container(ctx context.Context, source *dagger.Directory) (*dagger.Container, error) {
	// Production dependencies stage
	prodDeps := m.base(source).
		WithExec([]string{"pnpm", "install", "--prod", "--no-frozen-lockfile", "--ignore-scripts"}).
		WithWorkdir("/usr/src/app/node_modules/node-pty").
		WithExec([]string{"npm", "run", "install"}).
		WithWorkdir("/usr/src/app/node_modules/.pnpm/gc-stats@1.4.1/node_modules/gc-stats").
		WithExec([]string{"npm", "run", "install"}).
		WithWorkdir("/usr/src/app")

	// Build stage
	build, err := m.Build(ctx, source)
	if err != nil {
		return nil, err
	}

	// Final runtime image
	runtime := m.base(source).
		WithLabel("maintainer", "butlerx@notthe.cloud").
		WithEnvVariable("NODE_ENV", "production").
		WithDirectory("/usr/src/app/node_modules", prodDeps.Directory("/usr/src/app/node_modules")).
		WithDirectory("/usr/src/app/build", build).
		WithFile("/usr/src/app/package.json", source.File("package.json")).
		WithExec([]string{"apk", "add", "-U", "coreutils", "openssh-client", "sshpass"}).
		WithExec([]string{"mkdir", "-p", "/root/.ssh"}).
		WithExposedPort(3000).
		WithDefaultArgs([]string{"pnpm", "start"})

	return runtime, nil
}
