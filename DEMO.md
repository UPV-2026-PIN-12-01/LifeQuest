# LifeQuest demo

The existing Vercel frontend serves `/demo` and `/demo/home`. The two QR files in the repository root point to https://life-quest-project.vercel.app/demo. Deploy the frontend to that domain before printing the QR. No new database, Supabase user, backend deployment or runtime secrets are needed.

Each tab uses a local copy of the bundled Spanish demo. Refresh keeps it. **Reiniciar** restores the snapshot and **Salir** clears demo data and returns to the regular app. A normal sign-in in the same tab stays separate. Browser storage must be available. The first demo day is shifted to the date of the visit.

Tasks, goals, challenges, the timer, inventory, shop and achievement catalog use local data. Rewards are illustrative. Only the first exported equipment upgrade and selected task milestones are simulated. Battles, account settings, chat, rankings and social interactions require a regular account.

## Refreshing the public snapshot

Changes to the template account do not automatically become public. Run the following in PowerShell from the repository root with the usual backend database configuration. The explicit test uses a read-only connection. The intermediate file in backend/target is private.

```powershell
Set-Location backend
$env:DEMO_TEMPLATE_EMAIL = Read-Host 'Template email'
.\mvnw.cmd -Dtest=DemoExport test
Remove-Item Env:DEMO_TEMPLATE_EMAIL
```

Check that the test passed and review `target/demo.json` before continuing. All included names, descriptions, tasks, challenges, active goals and dates will be public. The export covers the previous 45 and next 14 days. The converter removes user IDs, reassigns record IDs and omits goal history. Review the resulting diff before publishing.

```powershell
Set-Location ../frontend
node demo-export.mjs
npm.cmd run build
```

With Vite running on port 5173, run `npm.cmd run test:e2e -- test/demo`. The test uses two tabs and checks task completion, purchases, reset, isolation and preservation of an existing login. Adjust the expected character and task names if changing templates.
