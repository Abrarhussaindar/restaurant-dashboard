# 🍽️ Restaurant Dashboard

A modern **restaurant analytics dashboard** built with **Next.js 13+ App
Router**, featuring data visualization, filtering, and real-time
insights into restaurant performance.

This project follows a **modular folder structure** ensuring separation
of concerns between UI, business logic, and API routes.

------------------------------------------------------------------------

## 📂 Project Structure

``` bash
/
├── app/                          # App Router (Next.js 13+)
│   ├── (dashboard)/              # Dashboard layout & pages
│   │   ├── layout.tsx            # Dashboard layout wrapper
│   │   ├── page.tsx              # Dashboard home
│   │   ├── restaurants/          # Restaurants section
│   │   │   ├── page.tsx          # Restaurants listing page
│   │   │   ├── components/       # Restaurants UI components
│   │   │   │   ├── RestaurantList.tsx
│   │   │   │   ├── SearchBar.tsx
│   │   │   │   ├── SortControls.tsx
│   │   │   │   └── FilterPanel.tsx
│   │   │   ├── [restaurantId]/   # Single restaurant view
│   │   │   │   ├── page.tsx
│   │   │   │   ├── components/   # Restaurant analytics widgets
│   │   │   │   │   ├── OrderTrends.tsx
│   │   │   │   │   ├── DailyOrdersChart.tsx
│   │   │   │   │   ├── DailyRevenueChart.tsx
│   │   │   │   │   ├── AvgOrderValue.tsx
│   │   │   │   │   └── PeakOrderHour.tsx
│   │   ├── components/           # Global dashboard components
│   │   │   ├── TopRestaurants.tsx
│   │   │   ├── DateRangePicker.tsx
│   │   │   ├── AmountRangeSlider.tsx
│   │   │   └── HourRangeSlider.tsx
│   ├── api/                      # API routes (backend logic)
│   │   ├── restaurants/          # Restaurants API
│   │   │   ├── route.ts
│   │   │   ├── [restaurantId]/
│   │   │   │   └── trends/route.ts
│   │   ├── top-restaurants/route.ts
│
├── components/                   # Reusable UI & layout components
│   ├── ui/                       # Base UI primitives
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Input.tsx
│   │   ├── Table.tsx
│   │   ├── Skeleton.tsx
│   │   └── Pagination.tsx
│   └── layout/                   # Layout building blocks
│       ├── Header.tsx
│       ├── Sidebar.tsx
│       └── Footer.tsx
│
├── lib/                          # Utilities & hooks
│   ├── api.ts                    # API client helpers
│   ├── cache.ts                  # Caching utilities
│   ├── utils.ts                  # General utilities
│   └── hooks/                    # Custom React hooks
│       ├── useRestaurants.ts
│       └── useOrderTrends.ts
│
├── public/                       # Static assets
│   ├── images/                   # Image assets
│   └── fonts/                    # Custom fonts
│
├── styles/                       # Global styles
│   └── globals.css
│
├── .env.local                    # Local environment variables
├── next.config.js                # Next.js configuration
├── package.json                  # Dependencies & scripts
├── tsconfig.json                  # TypeScript configuration
└── README.md                     # Documentation
```

------------------------------------------------------------------------

## 🚀 Features

-   **Restaurant analytics dashboard** with charts & KPIs
-   **Dynamic filtering & sorting** for restaurants
-   **Data visualization**: revenue trends, daily orders, average order
    value, and peak hours
-   **API routes** for fetching restaurant & order data
-   **Reusable components** with `ui/` primitives
-   **Responsive design** with Tailwind CSS

------------------------------------------------------------------------

## 🛠️ Tech Stack

-   **Frontend:** Next.js 13+, React, Tailwind CSS, shadcn/ui, Lucide
    Icons\
-   **Backend:** Next.js API routes\
-   **Charts:** ApexCharts / Recharts\
-   **Deployment:** Vercel / Render / VPS

------------------------------------------------------------------------

## 📦 Installation

``` bash
# Clone the repository
git clone https://github.com/Abrarhussaindar/restaurant-dashboard.git
cd restaurant-dashboard

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env.local

# Start the development server
npm run dev
```

------------------------------------------------------------------------

## 📜 License

This project is licensed under the MIT License.