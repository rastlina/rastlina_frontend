import { SITE_URL } from './seoUrls.js';

export const shippingPolicyId = `${SITE_URL}/shipping-policy#standard-shipping`;
export const returnPolicyId = `${SITE_URL}/returns-refund-policy#return-policy`;
const organization = {
  '@context': 'https://schema.org', '@type': 'OnlineStore', '@id': `${SITE_URL}/#organization`,
  name: 'Rastlina Nature Hub Private Limited', url: `${SITE_URL}/`,
};

const transitTime = { '@type': 'ServicePeriod', duration: { '@type': 'QuantitativeValue', minValue: 5, maxValue: 9, unitCode: 'DAY' } };
const destination = { '@type': 'DefinedRegion', addressCountry: 'IN' };

// Matches the published shipping policy and the current public checkout settings.
export const shippingPolicySchema = {
  ...organization,
  hasShippingService: {
    '@type': 'ShippingService', '@id': shippingPolicyId, name: 'Standard shipping within India',
    description: '₹99 below ₹499; free shipping on orders of ₹499 or more, subject to delivery PIN-code serviceability.',
    fulfillmentType: 'https://schema.org/FulfillmentTypeDelivery',
    handlingTime: { '@type': 'ServicePeriod', duration: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 3, unitCode: 'DAY' }, businessDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] },
    shippingConditions: [
      { '@type': 'ShippingConditions', shippingDestination: destination, orderValue: { '@type': 'MonetaryAmount', minValue: 0, maxValue: 498.99, currency: 'INR' }, shippingRate: { '@type': 'MonetaryAmount', value: 99, currency: 'INR' }, transitTime },
      { '@type': 'ShippingConditions', shippingDestination: destination, orderValue: { '@type': 'MonetaryAmount', minValue: 499, currency: 'INR' }, shippingRate: { '@type': 'MonetaryAmount', value: 0, currency: 'INR' }, transitTime },
    ],
  },
};

// The published policy is conditional (damage/incorrect items), not an unrestricted return window.
// Google's URL-only option accurately links shoppers to those terms without inventing new rights.
export const returnPolicySchema = {
  ...organization,
  hasMerchantReturnPolicy: {
    '@type': 'MerchantReturnPolicy', '@id': returnPolicyId,
    merchantReturnLink: `${SITE_URL}/returns-refund-policy`, applicableCountry: 'IN',
  },
};
