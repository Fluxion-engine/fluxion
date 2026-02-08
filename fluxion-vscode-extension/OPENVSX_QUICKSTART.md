# Quick Start: Open VSX Publishing

## ⚡ Fast Track (10 Minutes)

### 1. Sign In (2 min)
1. Go to: https://open-vsx.org/
2. Click "Login" → "Login with GitHub"
3. Authorize

### 2. Create Namespace (3 min)
1. Go to: https://open-vsx.org/user-settings/namespaces
2. Click "Create namespace"
3. Name: `Fluxion-Engine` (must match package.json)
4. Click "Create"
5. Verify email

### 3. Get Token (2 min)
1. Go to: https://open-vsx.org/user-settings/tokens
2. Click "Create new access token"
3. Check all permissions
4. Copy token (starts with `ovsx-`)

### 4. Publish! (3 min)
```powershell
# Install ovsx
npm install -g ovsx

# Publish
cd c:\Users\satya\Documents\GitHub\fluxion\fluxion\fluxion-vscode-extension
ovsx publish fluxion-vscode-0.1.1.vsix -p YOUR_TOKEN_HERE
```

✅ **Done!** Extension live at:
```
https://open-vsx.org/extension/Fluxion-Engine/fluxion-vscode
```

**Full details:** See OPENVSX_PUBLISHING_GUIDE.md
