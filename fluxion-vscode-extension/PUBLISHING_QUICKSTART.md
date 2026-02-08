# Quick Start: Publish in 10 Minutes

## ⚡ Fast Track Steps

### 1. Create Publisher (5 min)
1. Go to: https://marketplace.visualstudio.com/manage
2. Sign in with Microsoft account
3. Click "Create publisher"
4. Fill form, note your **Publisher ID**

### 2. Get Azure Token (3 min)
1. Go to: https://dev.azure.com
2. Profile → Personal Access Tokens → New Token
3. Name: "VS Code Publishing"
4. Scopes: Check **Marketplace (Manage)**
5. Copy token immediately!

### 3. Update Extension (1 min)
```bash
cd fluxion-vscode-extension

# Edit package.json:
"publisher": "your-publisher-id-here"
```

### 4. Publish! (1 min)
```bash
npm install -g @vscode/vsce
vsce login your-publisher-id
# Paste your token when prompted
vsce publish
```

✅ **Done!** Extension live in 5-10 minutes.

**Full details:** See MARKETPLACE_PUBLISHING_GUIDE.md
