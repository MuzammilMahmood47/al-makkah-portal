# Al-Makkah Photo State & Composing Center
### Technical Administration, Maintenance, & Deployment Guide

This document is a comprehensive guide created for **Mian Zubair Mahmood** to manage, run, customize, and deploy the Al-Makkah Photo State & Composing Center digital web application.

---

## 1. Project Directory Structure

Your project is organized inside the `M:\anty` workspace:
* **`index.html`** - The customer-facing frontend. Contains all text details, service tabs, forms, and layout blocks.
* **`style.css`** - The visual styling engine. Manages background ambient glows, emerald green branding accents, fonts, cards, and animations.
* **`app.js`** - The customer interaction engine. Computes photocopy costs, manages photo alignment canvas previews, steps through Domicile forms, and compiles WhatsApp messages.
* **`server.js`** - The active Node.js backend. Hosts static pages, uploads support documents, and maintains the order database.
* **`database.json`** - The JSON database where all customer receipts, repair quotes, and statuses are permanently saved.
* **`admin.html`** & **`admin.js`** - The Composing Desk Admin Dashboard. This is where you inspect incoming files, calculate billing, and change tracking indicators.
* **`owner_photo.jpg`** - Your official avatar photo displayed in the home profile card.
* **`uploads/`** - A directory where customer PDFs, CNIC scans, or photos are safely saved during printing requests.

---

## 2. How to Launch (Running Locally)

To launch the backend server and start hosting the website on your local computer:

1. Open your Windows search bar, type **CMD** (Command Prompt), and open it.
2. In Command Prompt, enter the following commands to navigate to your workspace and start the server:
   ```cmd
   M:
   cd \anty
   node server.js
   ```
3. Keep the Command Prompt window open! The server is now running.
4. Open your web browser (Google Chrome, Edge, etc.) and visit:
   * **Customer Page**: `http://localhost:8080`
   * **Admin Dashboard**: `http://localhost:8080/admin.html`

*To stop the server at any time, go to the Command Prompt window and press **CTRL + C**.*

---

## 3. How to Maintain & Make Changes (How to Edit)

### A. Changing Photocopy & Print Prices
If paper prices change in Pakistan and you need to adjust photocopy rates, open **`app.js`** in a text editor (like Notepad or VS Code) and edit lines 97–100:
```javascript
const baseBwSingle = 15;   // Price for 1-sided Black & White page (PKR)
const baseBwDouble = 12;   // Price for 2-sided Black & White page (PKR)
const baseColorSingle = 45; // Price for 1-sided Color page (PKR)
const baseColorDouble = 35; // Price for 2-sided Color page (PKR)
```
Simply change the numbers, save the file, and refresh your browser!

### B. Editing Mobile Repair Spare Part Base Rates
To adjust base pricing for smartphone screen replacements or battery fittings, open **`app.js`** and locate the `issuePrices` block around line 528:
```javascript
const issuePrices = {
  screen: { cost: 3500, time: '2 hours', ... },
  battery: { cost: 1800, time: '1 hour', ... },
  ...
};
```
Modify the `cost` value to adjust the calculated estimates immediately.

### C. Adding a New Mobile Accessory Product
To add a charger, cable, or protector to the shop grid, open **`index.html`**, locate the `<div class="products-grid" id="accessories-grid">` block (around line 173), copy one of the `<div class="product-card">` containers, paste it, and modify the name, tag, and price text.

### D. Backing Up Customer Orders & Receipts
All data is stored inside **`database.json`**. To backup all customer receipts, repair records, and prices:
1. Copy the **`database.json`** file.
2. Paste it in a safe folder or a USB backup drive.
*If your computer crashes, simply paste this backup file back into the `M:\anty\` folder, and all your records will be restored.*

---

## 4. How to Deploy (Taking Your Site Live on the Internet)

If you want to take your site live so people throughout Yazman, Bahawalpur, and all of Pakistan can access it on their mobile phones, follow this free and extremely robust deployment path:

### Step 1: Create a GitHub Repository
1. Go to [GitHub.com](https://github.com) and sign up for a free account.
2. Install [Git for Windows](https://git-scm.com/download/win).
3. Open CMD in `M:\anty` and run:
   ```cmd
   git init
   git add .
   git commit -m "Initial commit of Al-Makkah website"
   ```
4. Create a new repository on GitHub named `al-makkah-portal` and run the commands provided by GitHub to push your local code online.

### Step 2: Deploy Free on Render.com
[Render](https://render.com) is a modern cloud hosting provider that allows you to host Node.js Express servers completely for free!

1. Go to **Render.com** and sign up using your GitHub account.
2. Click **New** -> Select **Web Service**.
3. Connect your GitHub repository `al-makkah-portal`.
4. Configure the settings:
   * **Name**: `al-makkah-photo-state` (your live address will be `al-makkah-photo-state.onrender.com`)
   * **Runtime**: `Node`
   * **Build Command**: `npm install`
   * **Start Command**: `node server.js`
5. Click **Deploy Web Service**.

*Within 2-3 minutes, Render will build your site and give you a public web address that you can share in your WhatsApp groups! Any new orders sent from the customer site will immediately register in your database, and you can manage them from your phone or admin desk!*
