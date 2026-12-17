# LifeQuest demo

The existing Vercel frontend serves `/demo` and `/demo/home`. The standalone QR and the main code on the A4 sign point to https://life-quest-demo.vercel.app/demo. The smaller code opens https://life-quest-demo.vercel.app/login. Deploy the updated Spring backend and the frontend on their existing services. No new database, Supabase user or separate deployment is needed. The backend uses its existing Groq configuration.

Each tab uses a local copy of the bundled Spanish demo. Refresh keeps it. **Reiniciar** restores the snapshot and **Salir** clears demo data and returns to the regular app. A normal sign-in in the same tab stays separate. Browser storage must be available. The first demo day is shifted to the date of the visit.

Tasks, goals, challenges, the timer, inventory, shop and achievement catalog use local data. Rewards are illustrative. Only the first exported equipment upgrade and selected task milestones are simulated. Solo monster and boss fights run in the tab using the existing enemy catalog, simplified turn rules, equipment, potions and local rewards. There is no daily cap. Monster level locks and stamina costs still apply. Group battles and duels require a regular account.

Friends, requests, profiles, activity and rankings use six fictional players. Try accepting Vega, cancelling Leo or searching for Alba or Nico. Outgoing requests stay pending until cancelled. Settings save the character name, icon, photo thumbnail, email and preferences only in this tab. Use fictitious data. Password changes are disabled. The language and notification switches only save preferences.

## Demo chat

The escudero answers questions without account tools or database access. It can suggest tasks and challenges linked to existing pending tasks. **Crear** validates the card again and adds the item only to the current tab. **Descartar** dismisses it. Both choices work without any server request. For example, try “Propón una misión de lectura para mañana de 17:00 a 17:30” and “Sugiere un desafío para mi misión de lectura”. Sending a message calls the public POST endpoint `/api/demo/chat`, which forwards the message, up to three recent exchanges and a short summary of the demo character, tasks and challenges to Groq. Avoid personal information in demo data or prompts. The 20 most recent threads stay in tab storage. Reset or exit clears them. The server does not save conversations.

Each request uses one generation capped at 1,024 tokens. Each backend instance allows four concurrent calls, 20 per rolling minute and 240 per rolling hour shared across visitors. These in-memory limits reset on restart. The endpoint consumes the existing Groq quota.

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

With Vite running on port 5173, run `npm.cmd run test:e2e -- test/demo`. The tests check task completion, purchases, reset, isolation, solo battles, mocked AI requests and preservation of an existing login. Adjust the expected character and task names if changing templates.
