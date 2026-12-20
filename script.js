// Na radionici popuni samo ove dvije vrijednosti. Koristi javni ključ.
const SUPABASE_URL = "https://xmhpidqbpdacqxmsemar.supabase.co";

const PUBLISHABLE_KEY = "sb_publishable_JzV8sJxiBj8Vfk3rB_5Ovg_IPd4-f9e";

const demo = [
  ["Posljednji signal","SF",2025,8.9,"Radioamater u Sarajevu prima poruku iz sutrašnjeg dana."],
  ["Ispod površine","Misterija",2024,8.6,"Na dnu Une ronilac pronalazi sat koji još uvijek radi."],
  ["Noćna linija","Drama",2026,8.4,"Posljednji putnik mijenja planove jednog taksiste."],
  ["Iza grebena","Avantura",2023,8.2,"Dvije sestre kreću u potragu za izgubljenim skloništem."],
  ["Orbita","SF",2026,8.1,"Nestanak gravitacije otkriva tajnu svemirske stanice."],
  ["Prazna sala","Misterija",2022,7.9,"Projekcija počinje iako je kino zatvoreno već godinama."],
  ["Povratak","Drama",2021,7.7,"Mladi arhitekta vraća se u grad svog djetinjstva."],
  ["Niz rijeku","Avantura",2024,7.5,"Prijatelji u kanuu pokušavaju stići do cilja prije mraka."]
].map(([title,genre,release_year,rating,description]) =>
  ({title,genre,release_year,rating,description}));

const get = id => document.getElementById(id);
let movies = [];

// Supabase Data API. RLS u bazi određuje koje redove smijemo čitati.
async function loadMovies() {
  get("reload").disabled = true;
  get("status").textContent = "Učitavanje…";
  try {
    if (!SUPABASE_URL && !PUBLISHABLE_KEY) {
      movies = demo;
      get("source").textContent = "● Demo podaci";
    } else {
      get("source").textContent = "Supabase";
      if (!SUPABASE_URL.startsWith("https://") || !PUBLISHABLE_KEY.startsWith("sb_publishable_"))
        throw Error("Provjeri Project URL i Publishable Key.");
      const url = SUPABASE_URL.replace(/\/$/, "") +
        "/rest/v1/movies?select=title,genre,release_year,rating,description,image_url&published=eq.true";
      const response = await fetch(url, {headers: {apikey: PUBLISHABLE_KEY}});
      if (!response.ok) throw Error("HTTP " + response.status + " – provjeri tabelu movies, ključ i dozvole.");
      movies = await response.json();
      get("source").textContent = "● Supabase";
    }
    const genre = get("genre");
    const previous = genre.value;
    genre.replaceChildren(new Option("Svi žanrovi",""));
    const genres = [...new Set(movies.map(m => m.genre).filter(Boolean))];
    for (const name of genres) genre.add(new Option(name,name));
    if (genres.includes(previous)) genre.value = previous;
    render();
  } catch (error) {
    movies = [];
    get("movies").replaceChildren();
    get("status").textContent = "Greška pri učitavanju. " + error.message;
  } finally {
    get("reload").disabled = false;
  }
}

function render() {
  const query = get("search").value.trim().toLowerCase();
  const genre = get("genre").value;
  const sort = get("sort").value;
  const results = movies.filter(m => m.title.toLowerCase().includes(query)
    && (!genre || genre === m.genre));
  results.sort((a,b) => sort === "title" ? a.title.localeCompare(b.title,"bs") : b[sort]-a[sort]);
  get("movies").replaceChildren();
  get("status").textContent = !movies.length ? "Nema dostupnih filmova. Provjeri published i RLS." :
    results.length ? "Prikazano " + results.length + " od " + movies.length : "Nema rezultata za taj filter.";
  for (const movie of results) {
    const card = get("card").content.cloneNode(true);
    const poster = card.querySelector(".poster");
    poster.style.setProperty("--h", [...movie.title].reduce((n,c)=>n+c.charCodeAt(0),0)%360);
    card.querySelector("b").textContent = movie.title;
    card.querySelector("h2").textContent = movie.title;
    card.querySelector("span").textContent = "★ " + (movie.rating ?? "–");
    card.querySelector("small").textContent = movie.genre + " / " + movie.release_year;
    card.querySelector("p").textContent = movie.description;
    if (movie.image_url?.startsWith("https://")) {
      const image = new Image();
      image.alt = "";
      image.referrerPolicy = "no-referrer";
      image.onload = () => poster.append(image);
      image.src = movie.image_url;
    }
    get("movies").append(card);
  }
}
get("search").oninput = render;
get("genre").onchange = render;
get("sort").onchange = render;
get("reload").onclick = loadMovies;
loadMovies();

