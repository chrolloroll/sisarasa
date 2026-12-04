# SisaRasa

SisaRasa is a web-based food redistribution platform designed to reduce food waste by connecting food donors with people who need food. This platform allows donors, such as restaurants, food stalls, and catering services, to share surplus food that is still safe for consumption. Recipients can browse available food, check its location and expiration or pickup deadline, and claim portions according to their needs.

The platform provides features for managing food donations, monitoring available food portions, and recording food distribution. By making surplus food easier to share and access, SisaRasa aims to reduce food waste while encouraging a more sustainable and supportive community, particularly around campus areas.

This project is developed as a final project for the Database course, focusing on the implementation of database concepts in a web-based application.

### Features

- **Food Listing:** Displays available surplus food along with its description, category, location, quantity, and pickup deadline.
- **Food Search and Filtering:** Allows users to search for food by name, category, and location.
- **User Roles:** Provides different access and functionality for administrators, donors, and recipients.
- **Food Donation Management:** Allows donors to manage food listings and available portions.
- **Food Claiming:** Enables recipients to claim available food based on the remaining portions.
- **Distribution Monitoring:** Records claimed food portions and tracks food distribution.
- **Dashboard Statistics:** Displays information about available food, total portions, distributed portions, and registered donors.

### Technologies

- Next.js
- React
- JavaScript
- Supabase
- Bootstrap 5
- Node.js and npm

### Requirements

- Node.js (LTS recommended)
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

5. Configure the environment variables by creating a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Replace the placeholder values with the credentials from your Supabase project.

6. Run the development server:

```bash
npm run dev
```

7. Open [http://localhost:3000](http://localhost:3000) in your browser to access SisaRasa.

### Live Demo

You can access the deployed application here:

[https://sisarasa-three.vercel.app](https://sisarasa-three.vercel.app)

---

Developed as a final project for the Database course.
