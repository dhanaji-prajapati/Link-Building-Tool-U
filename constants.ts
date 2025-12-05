import { SubscriptionTier, Opportunity, PaymentType } from './types';

export const TIER_LIMITS = {
  [SubscriptionTier.BASIC]: 3,
  [SubscriptionTier.PRO]: 10,
  [SubscriptionTier.ENTERPRISE]: 50,
};

export const TIER_PRICING = {
  [SubscriptionTier.BASIC]: 49,
  [SubscriptionTier.PRO]: 99,
  [SubscriptionTier.ENTERPRISE]: 199,
};

export const DEFAULT_TYPES = [
  'Guest Post', 'Profile', 'Forum', 'Web 2.0', 'Classified', 'Image Sharing', 'Social Bookmark', 'Article Submission'
];

export const DEFAULT_CATEGORIES = [
  'Technology', 'Health', 'Finance', 'Education', 'Travel', 'Fashion', 'Real Estate', 'General', 'Business', 'Marketing'
];

export const MOCK_ADMIN_USER = {
  id: 'admin-1',
  name: 'Super Admin',
  email: 'admin@linkmaster.ai',
  role: 'SUPER_ADMIN' as const,
  avatarUrl: 'https://ui-avatars.com/api/?name=Super+Admin&background=0D8ABC&color=fff',
  password: 'admin'
};

export const MOCK_CLIENT_USER = {
  id: 'client-1',
  name: 'John Doe',
  email: 'john@example.com',
  role: 'CLIENT' as const,
  tier: SubscriptionTier.BASIC,
  avatarUrl: 'https://ui-avatars.com/api/?name=John+Doe&background=random',
  company: 'Doe Enterprises',
  password: 'password'
};

// Generate some mock opportunities
const generateMockOpportunities = (): Opportunity[] => {
  const opps: Opportunity[] = [];
  const domains = ['techcrunch.com', 'forbes.com', 'medium.com', 'quora.com', 'reddit.com', 'behance.net', 'dribbble.com', 'hubspot.com'];
  
  for (let i = 0; i < 50; i++) {
    const type = DEFAULT_TYPES[Math.floor(Math.random() * DEFAULT_TYPES.length)];
    const domain = domains[Math.floor(Math.random() * domains.length)];
    opps.push({
      id: `opp-${i}`,
      websiteUrl: `https://site-${i}.${domain}`,
      da: Math.floor(Math.random() * 60) + 20,
      type: type,
      category: DEFAULT_CATEGORIES[Math.floor(Math.random() * DEFAULT_CATEGORIES.length)],
      country: 'USA',
      priceType: Math.random() > 0.7 ? PaymentType.PAID : PaymentType.FREE,
      priceAmount: Math.random() > 0.7 ? Math.floor(Math.random() * 100) : 0
    });
  }
  return opps;
};

export const MOCK_OPPORTUNITIES = generateMockOpportunities();