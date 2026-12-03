# vyoiōn portable healthcare companion

vyoiōn is a portable Windows app by INCENDO that explains health information and medical reports in plain language. It runs in your browser and connects to Google Gemini using either your own API key or a separately configured shared service.

## Start the app on Windows

1. Download or unzip the project folder.
2. Double-click `start-vyoion.bat`.
3. Leave the PowerShell window open while using the app. Closing it stops the local app server.
4. Keep an internet connection available for cloud responses.

Personal-key mode needs no separate Python, Node.js, or app installer. The launcher uses Windows PowerShell and opens vyoiōn in your default browser.

## Set up your own Gemini API key

Each user should use a key from their own Google AI Studio account. vyoiōn does not include a shared or public key.

1. Create a key in [Google AI Studio](https://aistudio.google.com/app/apikey). Check the account's current access, usage limits, and any billing settings there.
2. Start vyoiōn, then choose **API key** in the app's bottom bar or open **Settings**.
3. Paste your key and choose **Save and verify**.
4. After verification, vyoiōn saves the key on this computer and selects it automatically on later launches.
5. To add or switch keys, open **API key** and use **Saved API keys**. Choose **Forget selected** to remove a saved key from this computer.

### Where your key is stored

Saved keys are kept in `redist/api-keys.json` on this computer. This is a plain-text local file, so anyone who can read that file can use its keys. It is excluded by `.gitignore`, but never add it to GitHub, email it, put it in a screenshot, or include it in a client download. A fresh clone has no saved key; each user sets up their own.

The older `redist/api-key.txt` file is imported locally if present. Do not commit it either. If you move your folder to another PC, remove these local key files before creating a public zip. The new user then enters their own key in the app.

If you need a different or replacement key, create it in your own AI Studio account and save it in vyoiōn. If a key has appeared in a commit, screenshot, chat, or other shared place, revoke it and create a replacement; deleting the visible text alone does not make an exposed key safe again.

### Shared-service mode

If Settings says **Shared cloud access**, this copy has `redist/api-endpoint.txt` configured and uses a separately operated cloud service instead of a personal key. The service operator pays for and manages that provider account and its limits. For a public GitHub download where each user supplies a personal key, do not include this endpoint file. Shared-service deployment details are in [`cloudflare/worker/README.md`](cloudflare/worker/README.md).

## If GitHub blocks a push for a secret

Do not bypass the warning or push the key. Revoke any real exposed key first. Remove it from the file and from every commit GitHub lists; changing only the newest README does not remove an older copy from Git history. GitHub's [push-protection instructions](https://docs.github.com/en/code-security/how-tos/secure-your-secrets/work-with-leak-prevention/push-protection-on-the-command-line) explain how to amend the latest commit or edit an earlier commit and retry the push.

Before committing, review `git status` and the staged changes. If a local key or endpoint file was tracked before the ignore rule was added, remove it from Git tracking while keeping the local file:

```powershell
git rm --cached --ignore-unmatch redist/api-keys.json redist/api-key.txt redist/api-endpoint.txt
```

Then commit the removal and check the GitHub push-protection report again. Never place keys in source files, documentation, commit messages, or screenshots.

## Features

- Dark glass styling by default, with a light-mode switch.
- Text, voice, and video conversations, with a selectable thinking level for text replies.
- Named recent chats. Chats stay in the current tab by default; opt in under Settings to save text and card history in this browser on this computer.
- PDF and image uploads for medical-report explanations.
- Optional camera preview and live video conversation.
- Weather, local-time, and place cards when relevant to a request.
- Microphone selection and a local microphone test in Settings.

## Privacy and healthcare

When you submit a message or report, it is sent to the configured cloud provider. Live voice sends microphone audio while connected. Live video can send camera frames while connected. By default, chat text and cards stay in the current tab and clear when it closes. If you enable **Save chats on this device**, text and card history is stored in this browser on this computer until you turn that setting off. Uploaded file contents are not saved with chat history; reattach a report after reopening a chat. Avoid sending information you do not want processed by the configured service.

vyoiōn provides educational explanations; it does not diagnose or replace emergency care. Seek urgent help for severe or sudden symptoms.
