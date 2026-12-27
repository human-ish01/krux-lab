// Who made each photo, and its licence. Kept in step with CREDITS.md.
const a = (href, t) => `<a href="${href}" target="_blank" rel="noopener">${t}</a>`;
export const CREDITS = {
  gpu: `A gaming graphics card (GeForce GTX 1080). Photo: ${a('https://commons.wikimedia.org/wiki/File:Nvidia_GeForce_GTX_1080_Ti_Founders_Edition_unpacking_(27347713181).jpg', 'Manifest Interactive')}, ${a('https://creativecommons.org/licenses/by/2.0', 'CC BY 2.0')}, made smaller and cropped.`,
  cpu: `A CPU on its board (a Ryzen 7 laptop chip; this one also has a small GPU built in). Photo: ${a('https://commons.wikimedia.org/wiki/File:Ryzen_5700U.jpg', 'Jawad.N.N')}, ${a('https://creativecommons.org/licenses/by-sa/4.0', 'CC BY-SA 4.0')}, made smaller and cropped.`,
};
