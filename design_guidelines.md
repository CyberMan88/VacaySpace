# Design Guidelines: Vacation Management System

## Design Approach: Reference-Based (Inspired by Airbnb/Booking.com)
Given the travel/vacation domain, I'm drawing inspiration from industry leaders like Airbnb and Booking.com, emphasizing visual appeal and user-friendly booking experiences.

## Core Design Elements

### A. Color Palette
**Light Mode:**
- Primary: 215 85% 50% (trust-inspiring blue)
- Secondary: 215 15% 95% (light gray backgrounds)
- Accent: 25 85% 55% (warm orange for CTAs)
- Text: 215 25% 25% (dark blue-gray)

**Dark Mode:**
- Primary: 215 75% 60% (lighter blue)
- Secondary: 215 25% 15% (dark backgrounds)
- Accent: 25 80% 60% (softer orange)
- Text: 215 15% 85% (light gray)

### B. Typography
- **Primary Font:** Inter (Google Fonts) - clean, modern sans-serif
- **Display Font:** Poppins (Google Fonts) - for headings and hero text
- **Hierarchy:** 
  - Hero: 3xl-4xl bold
  - Section headers: 2xl semibold
  - Card titles: lg semibold
  - Body text: base regular

### C. Layout System
**Spacing Units:** Tailwind 2, 4, 6, 8, 12, 16
- Card padding: p-6
- Section spacing: mb-12
- Component gaps: gap-4 to gap-8
- Container max-width: max-w-7xl

### D. Component Library

**Vacation Cards:**
- Clean white/dark cards with subtle shadows
- Prominent vacation images (16:9 ratio)
- Clear hierarchy: destination → dates → price
- Like button with heart icon and counter
- Maximum 3 cards per row on desktop

**Navigation:**
- Clean header with logo and user menu
- Admin/User role indicators
- Dropdown menus for user actions

**Forms:**
- Floating labels for vacation management
- Date pickers with calendar interface
- Image upload with drag-and-drop zones
- Validation feedback with color-coded messages

**Admin Dashboard:**
- Sidebar navigation for CRUD operations
- Data tables with sorting capabilities
- Modal dialogs for vacation editing
- Bulk action capabilities

**Authentication:**
- Centered login/register forms
- Social login options styled consistently
- Password strength indicators
- Email validation feedback

### E. Visual Treatments

**Gradients:**
- Hero backgrounds: Subtle blue to purple gradients (215 85% 50% to 250 75% 55%)
- Card hover states: Light gradient overlays
- CTA buttons: Warm gradient (25 85% 55% to 15 80% 50%)

**Interactive Elements:**
- Hover effects on cards (subtle scale and shadow increase)
- Smooth transitions (300ms ease-in-out)
- Loading states with skeleton screens
- Success/error toast notifications

## Images Section

**Hero Image:** 
Large vacation destination hero image (tropical beach or mountain landscape) spanning full viewport width, positioned behind hero text with dark overlay for text readability.

**Vacation Card Images:**
High-quality destination photos (1200x675px) showing hotels, beaches, cityscapes, or attractions. Each card requires one primary image.

**Placeholder Images:**
Use Unsplash API for vacation/travel images during development with search terms: "vacation", "travel", "hotel", "beach", "mountain".

**Admin Interface:**
No large images needed - focus on clean, data-driven layouts with small thumbnails for vacation management.

The design emphasizes trust, wanderlust, and ease of use while maintaining the professional booking platform aesthetic users expect from travel applications.