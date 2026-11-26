import { vastuGuideContent } from './vastuGuide';
import { arrivalCareContent, deliveryGuideContent } from './visualJournal';
import { beginnerGuide, selfWateringGuide } from './plantGuides';

export const blogs = [
  {
    id: 1,
    title: 'Top 10 Vastu Plants for Home: Placement and Care',
    excerpt: 'Explore 10 indoor Vastu plants, including money plant, lucky bamboo and jade. Learn traditional placement ideas and practical plant care for your home.',
    image: '/optimized/blog-vastu-v2.webp',
    imageAlt: 'A selection of Rastlina plants in original ivory self-watering pots in a sunlit home',
    date: 'Oct 12, 2025', publishedDate: '2025-10-12', modifiedDate: '2026-10-24', tag: 'Vastu & Living',
    content: vastuGuideContent,
  },
  {
    id: 2,
    title: 'Indoor Plant Care After Delivery: Watering, Light and Drooping Leaves',
    excerpt: 'Learn how to care for your new indoor plant after delivery, check soil moisture, find the right light and respond to a drooping peace lily.',
    image: '/optimized/journal-arrival-unbox.webp',
    imageAlt: 'Gently unboxing a healthy plant in its original branded Rastlina pot',
    date: 'Updated Oct 25, 2026', publishedDate: '2025-09-28', modifiedDate: '2026-10-25', tag: 'Arrival Care',
    content: arrivalCareContent,
  },
  {
    id: 3,
    title: 'Indoor Plant Delivery Across India: Shipping and Packaging',
    excerpt: 'Learn how Rastlina prepares live indoor plants for delivery across India, with safe packaging, delivery estimates and guidance for unboxing your plant.',
    image: '/optimized/journal-delivery-hero.webp',
    imageAlt: 'A healthy plant protected in a delivery carton with its original Rastlina pot',
    date: 'Updated Oct 25, 2026', publishedDate: '2025-09-15', modifiedDate: '2026-10-25', tag: 'Delivery & Gifting',
    content: deliveryGuideContent,
  },
  {
    id: 4,
    title: '5 Easy Indoor Plants for Beginners in India',
    excerpt: 'Find five easy-to-care-for indoor plants for Indian homes, with advice on light, watering and choosing your first Rastlina plant.',
    image: '/optimized/journal-money-plant.webp', imageAlt: 'Rastlina money plant with patterned green leaves in a self-watering pot',
    date: 'Nov 26, 2026', publishedDate: '2026-11-26', tag: 'Plant Guides', content: beginnerGuide,
  },
  {
    id: 5,
    title: 'How Self-Watering Pots Work: A Complete Indoor Plant Care Guide',
    excerpt: 'Understand Rastlina’s self-watering planter, how the reservoir supplies moisture, when to water and how to avoid waterlogged soil.',
    image: '/optimized/journal-arrival-moisture.webp', imageAlt: 'Checking soil moisture in a Rastlina self-watering plant pot',
    date: 'Nov 26, 2026', publishedDate: '2026-11-26', tag: 'Self-Watering Pots', content: selfWateringGuide,
  },
];
