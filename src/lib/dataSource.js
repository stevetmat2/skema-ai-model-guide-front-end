// Single entry point for the guide's data.
// v1 bundles the JSON file. In v2, replace the body of loadGuide with
//   const res = await fetch(`${import.meta.env.VITE_API_URL}/guide`); return res.json();
// The rest of the application only depends on the shape returned here.
import guide from '../data/guide.json';

export async function loadGuide() {
  return guide;
}
