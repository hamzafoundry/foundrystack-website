/*
  SITE SETTINGS: the only file to edit for the New Year offer and the snow.

  After changing a value the site must be rebuilt and deployed. Editing this file on GitHub,
  on the "main" branch, does both automatically (it takes a few minutes).
  When the end date passes, the offer and the snow stop by themselves: no deploy needed.
*/
export const siteSettings = {
  // Snow: true = on, false = off. It also stops by itself after the end date below.
  snow: true,

  // New Year spots left (0 to 10). Lower it by hand when a client pays the deposit. 0 ends the offer.
  spotsLeft: 10,

  // Last day of the offer, as 'YYYY-MM-DD'. It ends at 11:59 PM US Eastern time on this day.
  offerEndDate: '2027-01-31',
};
