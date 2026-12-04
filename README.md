# SisaRasa

SisaRasa is a web-based food redistribution platform designed to reduce food waste by connecting food donors with people who need food. Through this platform, donors can share surplus food that is still safe for consumption, while recipients can browse and claim available food based on their needs.

The platform provides features for managing food donations, searching available food by name, category, and location, and monitoring food distribution. By making surplus food easier to share and access, SisaRasa aims to reduce food waste and encourage a more sustainable community, particularly around campus areas.

This project is developed as a final project for the Database course, focusing on the implementation of database concepts in a web-based application.

### Features

- **Food Listing:** Displays available surplus food along with its description, category, location, quantity, and pickup deadline.
- **Food Search and Filtering:** Allows users to search for food by name, category, and location.
- **User Roles:** Provides different access for administrators, donors, and recipients.
- **Food Donation Management:** Allows donors to manage their food listings and available portions.
- **Food Claiming:** Enables recipients to claim available food portions.
- **Distribution Monitoring:** Records food claims and tracks distributed portions.
- **Dashboard Statistics:** Displays information about available food, total portions, distributed portions, and registered donors.

### Technologies

- Next.js 16
- React 19
- JavaScript
- Supabase
- Bootstrap 5
- Node.js and npm

### Requirements

- Node.js
- npm
- Supabase account and project

### How to Run

1. Install Node.js if it is not already installed. ([https://nodejs.org/](https://nodejs.org/))

2. Clone this repository:

```bash
git clone https://github.com/chrolloroll/sisarasa.git
```

3. Navigate to the project directory:

```bash
cd sisarasa
```

4. Install all project dependencies:

```bash
npm install
```

5. Create a new project in [Supabase](https://supabase.com/).

6. Open the SQL Editor in your Supabase dashboard. Copy the contents of `database.sql` from this repository and execute the SQL script to create the database tables.

7. Create a `.env.local` file in the root directory and configure the following environment variables:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

Replace the placeholder values with the corresponding credentials from your Supabase project.

**Note:** Keep your `SUPABASE_SERVICE_ROLE_KEY` private. Do not share it or upload your `.env.local` file to GitHub.

8. Run the development server:

```bash
npm run dev
```

9. Open [http://localhost:3000](http://localhost:3000) in your browser to access SisaRasa.

### Live Demo

Access the deployed application here:

[https://sisarasa-three.vercel.app](https://sisarasa-three.vercel.app)

The live demo is already connected to its own Supabase database, so you do not need to configure a separate database just to access the application.

---

Developed as a final project for the Database course.
