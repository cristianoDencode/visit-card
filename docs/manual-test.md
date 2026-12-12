# Checklist de test manual de celular

Roteiro para que the human test the app in a real cell phone after the deploy.
Run every item in a real iPhone and in a real Android, and tick each box by hand.

**Legend:** **Dono** = dono of the card, logged in. **Visitante** = other person, in other cell phone.

Before you start: pick a new profile, never tested, and write down the slug of the card, so the URL matches.

## Checklist

- [ ] **1. Dono: criar the account pelo celular.** Open the site in the cell phone browser; create the account with e-mail and password; edit the profile; then add the fields telephone, WhatsApp, e-mail, Instagram, LinkedIn and site. Check the card shows all the fields.
- [ ] **2. Dono: instalar the app.** Android: press the button "Instalar app". iPhone: press "Compartilhar" and then "Adicionar à Tela de Início". Then open the app by the icon (not by the browser) and check the app starts.
- [ ] **3. Dono: open the share page.** Check the QR code appears; then press the button "Compartar link" and check the native share window opens.
- [ ] **4. Visitante: scan the QR code with the camera.** Point the camera of the other cell phone at the QR code, outside the app; check the URL opens `/c/<slug>` and shows the card.
- [ ] **5. Visitante: press the button "Salvar contato".** Check the new contact window shows name, telephone numbers, e-mail and links; save the contact, then open it and check the data.
- [ ] **6. Visitante: press the button of one telephone.** Check the app adds only that number and leaves the other numbers out.
- [ ] **7. Visitante: check the links.** WhatsApp opens the chat; Instagram and LinkedIn open the profile; the e-mail opens the e-mail app; the site opens in the browser.
- [ ] **8. Dono: test the offline mode.** Turn on airplane mode, open the app by the icon and check the share page with the QR code still opens (it works only if the page was open before).
- [ ] **9. Visitante: open a slug that does not exist.** Check the screen shows "Cartão não found", not a blank page and not an error message.
- [ ] **10. Write each problem as a new task T-9XX.** For each problem found, create a task `T-9XX` with: cell phone (iPhone or Android), item number, expected result and result seen. Add a screenshot if possible.

## Notes

- Check the address bar each time, so you know if you are in the browser or in the installed app.
- Log the date, the cell phone model and the app version of each run, to compare with the next deploy.
