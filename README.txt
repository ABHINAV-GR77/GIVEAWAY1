SpinLive | Complete Netlify project

Existing GitHub site
Upload the extracted give folder at the repository root so the file paths are give/public/index.html and give/netlify/functions/spin.mjs. Replace matching files. Avoid give/give.
Keep Netlify base directory give. The included netlify.toml sets public and netlify/functions relative to that base. No build command is required.
After the production deploy succeeds, open the production URL. For a function routing check, visit /.netlify/functions/spin on the same domain. It should return JSON with ready set to true. Test room creation and joining separately.

Windows alternative
Install Node.js LTS and run Deploy.bat from this folder only if you want to publish from your PC instead of GitHub. The script signs in to Netlify and publishes the project. Do not use a static-only upload.

Hosting
Click Create giveaway. Share the link from Copy link. Keep the original browser profile for host access. Use display names only. Entries are visible on stream. Repeat entry checks are per browser, not verified identity.
Room access expires after 24 hours. New giveaway deletes the current room from Netlify Blobs. Expiration alone does not erase stored data. Winner history and removal are local to the host tab and reset on reload.
