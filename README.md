# QuantCooks

**QuantCooks** is the sovereign AI video editor of the QuantOS ecosystem: a multi-track NLE with WebCodecs hardware acceleration, 18 QuantCooks Rust/WASM applications, QuantStudio integration, and zero cloud lock-in.

[![License: MIT](https://img.shields.io/badge/license-MIT-green?style=flat)](LICENSE)

## Development

Install [proto](https://moonrepo.dev/proto) if you haven't already:

**Linux, macOS, WSL:**

```sh
bash <(curl -fsSL https://moonrepo.dev/install/proto.sh)
```

**Windows (PowerShell):**

```powershell
irm https://moonrepo.dev/install/proto.ps1 | iex
```

If shims fail to run, allow local scripts for your user:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

From the repo root:

```sh
proto use    # installs the tools pinned in .prototools
```

```sh
moon run web:dev       # localhost:5173
moon run api:dev       # localhost:8787
moon run desktop:dev   # see apps/desktop/README.md
```

## License

[MIT](LICENSE)

Based on [OpenCut](https://github.com/OpenCut-app/OpenCut) (MIT). See [NOTICES.txt](NOTICES.txt) for full upstream attribution.
