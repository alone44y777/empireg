
"use client";

import { useState } from "react";
import {
  Search, Menu, X, ArrowRight, Users, Globe,
  Sparkles, Bot, Code2, GraduationCap, Gamepad2,
  Briefcase, MessageCircle, ShieldCheck, Compass
} from "lucide-react";

const categories = [
  { name: "WhatsApp Communities", icon: MessageCircle, count: "Explore Groups" },
  { name: "Telegram Channels", icon: SendIcon, count: "Explore Channels" },
  { name: "Discord Servers", icon: Users, count: "Explore Servers" },
  { name: "AI Tools", icon: Bot, count: "Discover AI" },
  { name: "Developer Tools", icon: Code2, count: "Explore Tools" },
  { name: "Education", icon: GraduationCap, count: "Learn Together" },
  { name: "Gaming", icon: Gamepad2, count: "Join Gamers" },
  { name: "Business", icon: Briefcase, count: "Grow Together" },
];

function SendIcon({ size = 25 }: { size?: number }) {
  return <MessageCircle size={size} />;
}

type Listing = {
  id: string;
  title: string;
  description: string | null;
  url: string;
  thumbnail_url: string | null;
  is_verified: boolean;
};

export default function HomeContent({
  listings,
  siteName,
  tagline,
}: {
  listings: Listing[];
  siteName: string;
  tagline: string;
}) {
  const [search, setSearch] = useState("");
  const [menu, setMenu] = useState(false);

  return (
    <main>
      <style jsx global>{`
        * { box-sizing: border-box; }
        .site { min-height:100vh; background:#080b14; color:#f4f6ff; }
        .nav { height:78px; display:flex; align-items:center;
          justify-content:space-between; border-bottom:1px solid rgba(255,255,255,.08);
          padding:0 5%; position:sticky; top:0; z-index:10;
          background:rgba(8,11,20,.92); backdrop-filter:blur(18px); }
        .brand { display:flex; align-items:center; gap:11px; font-size:20px; font-weight:900; }
        .logo { width:43px; height:43px; border-radius:13px; object-fit:cover; }
        .navlinks { display:flex; gap:28px; align-items:center; color:#a5adc0; font-size:14px; }
        .navlinks a:hover { color:#c084fc; }
        .btn { border:0; border-radius:11px; padding:12px 19px;
          background:linear-gradient(110deg,#9333ea,#2563eb); color:white;
          font-weight:700; display:inline-flex; align-items:center; gap:8px; }
        .hero { padding:95px 20px 75px; text-align:center;
          background:radial-gradient(ellipse at 50% 10%,rgba(126,34,206,.19),transparent 55%); }
        .tag { display:inline-flex; gap:8px; align-items:center; border:1px solid #49316b;
          padding:9px 15px; border-radius:30px; color:#d8b4fe; font-size:12px; }
        .hero h1 { font-size:clamp(39px,7vw,76px); line-height:1.12;
          font-weight:900; letter-spacing:-3px; margin:27px auto 18px; max-width:850px; }
        .gradient { background:linear-gradient(90deg,#c084fc,#38bdf8);
          -webkit-background-clip:text; background-clip:text; color:transparent; }
        .hero p { color:#929bb0; max-width:610px; margin:0 auto;
          font-size:16px; line-height:1.8; }
        .search { display:flex; align-items:center; gap:12px; max-width:590px;
          margin:32px auto 20px; padding:8px 10px 8px 17px;
          border:1px solid rgba(255,255,255,.13); background:#121827;
          border-radius:15px; }
        .search input { flex:1; min-width:0; background:transparent;
          border:0; outline:none; color:white; padding:10px 0; }
        .search button { border:0; border-radius:10px; background:#9333ea;
          color:white; padding:12px 17px; font-weight:700; }
        .hero-actions { display:flex; justify-content:center; gap:13px; flex-wrap:wrap; margin-top:22px; }
        .secondary { border:1px solid #343b4e; border-radius:11px;
          padding:12px 19px; color:#e1e5ef; }
        .stats { display:flex; justify-content:center; gap:55px; flex-wrap:wrap;
          padding:25px 10px 45px; color:#aab3c7; }
        .stat strong { display:block; color:white; font-size:23px; margin-bottom:5px; }
        .section { width:min(1120px,92%); margin:0 auto; padding:40px 0 65px; }
        .section-head { display:flex; justify-content:space-between; align-items:end;
          gap:15px; margin-bottom:25px; flex-wrap:wrap; }
        .section h2 { font-size:27px; font-weight:850; margin-bottom:8px; }
        .sub { color:#929bb0; font-size:14px; }
        .category-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:16px; }
        .category { background:linear-gradient(145deg,#141c2e,#0e1421);
          border:1px solid rgba(255,255,255,.08); border-radius:17px;
          padding:23px 19px; transition:.2s; }
        .category:hover { transform:translateY(-5px); border-color:#8b5cf6; }
        .cat-icon { width:47px; height:47px; display:grid; place-items:center;
          background:rgba(147,51,234,.15); color:#c084fc; border-radius:13px; margin-bottom:17px; }
        .category h3 { font-size:15px; margin-bottom:8px; }
        .category p { font-size:12px; color:#929bb0; }
        .feature { display:grid; grid-template-columns:1.3fr 1fr; gap:20px; }
        .feature-card { border:1px solid rgba(255,255,255,.09);
          border-radius:19px; padding:29px; background:linear-gradient(140deg,#17152e,#111a2b); }
        .feature-card h3 { font-size:22px; margin:15px 0 10px; }
        .feature-card p { color:#9ba5ba; line-height:1.8; font-size:14px; }
        .listing-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:17px; }
        .listing-card { background:#111827; border:1px solid rgba(255,255,255,.09);
          border-radius:17px; padding:17px; min-width:0; }
        .listing-card img { width:100%; height:155px; object-fit:cover;
          border-radius:12px; margin-bottom:15px; }
        .verified { display:inline-flex; align-items:center; gap:5px;
          color:#93c5fd; background:rgba(59,130,246,.12);
          border:1px solid rgba(96,165,250,.3); border-radius:30px;
          padding:4px 9px; font-size:11px; font-weight:700; }
        .visit { display:inline-flex; align-items:center; gap:7px;
          background:#9333ea; color:white; padding:10px 14px;
          border-radius:10px; margin-top:15px; font-size:13px; font-weight:700; }
        .footer { border-top:1px solid rgba(255,255,255,.08);
          padding:30px 5%; text-align:center; color:#8993a8; font-size:12px; line-height:2; }
        .mobile-menu { display:none; background:transparent; border:0; color:white; }
        @media(max-width:750px) {
          .nav { height:68px; }
          .navlinks { display:none; }
          .mobile-menu { display:block; }
          .navlinks.open { display:flex; position:absolute; top:68px; left:0; right:0;
            background:#101625; padding:22px; flex-direction:column; align-items:stretch; }
          .category-grid { grid-template-columns:repeat(2,1fr); gap:11px; }
          .category { padding:17px 13px; }
          .feature { grid-template-columns:1fr; }
          .listing-grid { grid-template-columns:1fr; }
          .hero { padding:75px 15px 45px; }
          .hero h1 { letter-spacing:-1.5px; }
          .stats { gap:25px; }
        }
        @media(min-width:500px) and (max-width:750px) {
          .listing-grid { grid-template-columns:repeat(2,1fr); }
        }
        @media(max-width:360px) {
          .category-grid { grid-template-columns:1fr; }
          .search button { padding:11px; }
        }
      `}</style>

      <div className="site">
        <header className="nav">
          <a href="/" className="brand">
            <img
              className="logo"
              src="https://files.catbox.moe/fdkpf4.jpg"
              alt={`${siteName} Logo`}
            />
            <span>{siteName}</span>
          </a>

          <nav className={`navlinks ${menu ? "open" : ""}`}>
            <a href="/">Home</a>
            <a href="#categories">Categories</a>
            <a href="#features">Features</a>
            <a href="#about">About</a>
            <a href="/login" className="btn">Login <ArrowRight size={15}/></a>
          </nav>

          <button className="mobile-menu" onClick={() => setMenu(!menu)} aria-label="Toggle menu">
            {menu ? <X/> : <Menu/>}
          </button>
        </header>

        <section className="hero">
          <div className="tag"><Sparkles size={15}/> YOUR WORLD OF COMMUNITIES</div>

          <h1>
            One Platform.<br/>
            <span className="gradient">Endless Communities.</span>
          </h1>

          <p>
            Discover amazing communities, explore powerful tools,
            connect with people and find your place in the digital world.
          </p>

          <form className="search" onSubmit={(e) => {
            e.preventDefault();
            window.location.href = `/explore?q=${encodeURIComponent(search)}`;
          }}>
            <Search size={21} color="#929bb0"/>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search communities, tools and more..."
            />
            <button type="submit">Search</button>
          </form>

          <div className="hero-actions">
            <a href="#categories" className="btn">Explore Communities <Compass size={17}/></a>
            <a href="/register" className="secondary">Join Community</a>
          </div>
        </section>

        <div className="stats">
          <div className="stat"><strong>∞</strong> Endless Discovery</div>
          <div className="stat"><strong><Users size={22}/></strong> Global Connections</div>
          <div className="stat"><strong><ShieldCheck size={22}/></strong> Moderated Listings</div>
        </div>

        <section className="section" id="categories">
          <div className="section-head">
            <div>
              <h2>Explore Categories</h2>
              <p className="sub">Find the communities that match your interests.</p>
            </div>
            <a href="/categories" className="gradient">View All <ArrowRight size={15}/></a>
          </div>

          <div className="category-grid">
            {categories.map((cat) => {
              const Icon = cat.icon;
              return (
                <a className="category" href={`/explore?category=${encodeURIComponent(cat.name)}`} key={cat.name}>
                  <div className="cat-icon"><Icon size={24}/></div>
                  <h3>{cat.name}</h3>
                  <p>{cat.count} →</p>
                </a>
              );
            })}
          </div>
        </section>

        <section className="section" id="latest">
          <div className="section-head">
            <div>
              <h2>Latest Communities</h2>
              <p className="sub">Recently approved communities and resources.</p>
            </div>
            <a href="/explore" className="gradient">View All <ArrowRight size={15}/></a>
          </div>

          {listings.length > 0 ? (
            <div className="listing-grid">
              {listings.map((item) => (
                <article key={item.id} className="listing-card">
                  {item.thumbnail_url && (
                    <img src={item.thumbnail_url} alt="" loading="lazy" />
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold">{item.title}</h3>

                    {item.is_verified && (
                      <span className="verified">
                        <ShieldCheck size={13} /> Verified
                      </span>
                    )}
                  </div>

                  <p className="sub mt-2">
                    {item.description || `Discover this community on ${siteName}.`}
                  </p>

                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="visit"
                  >
                    Visit Link <ArrowRight size={15}/>
                  </a>
                </article>
              ))}
            </div>
          ) : (
            <div className="feature-card text-center">
              <Compass size={30} />
              <h3>No communities yet</h3>
              <p>Approved listings will appear here.</p>
            </div>
          )}
        </section>

        <section className="section" id="features">
          <div className="section-head">
            <div>
              <h2>Built for Discovery</h2>
              <p className="sub">Everything you need to explore and connect.</p>
            </div>
          </div>

          <div className="feature">
            <div className="feature-card">
              <Sparkles size={27} color="#c084fc"/>
              <h3>Discover Something New</h3>
              <p>Explore communities, useful websites, AI tools and developer resources in one organized platform.</p>
            </div>
            <div className="feature-card">
              <Globe size={27} color="#38bdf8"/>
              <h3>Your Community, Your Space</h3>
              <p>Submit your own community and manage your listings through your personal dashboard.</p>
            </div>
          </div>
        </section>

        <section className="section" id="about">
          <div className="feature-card" style={{textAlign:"center"}}>
            <ShieldCheck size={30} color="#c084fc"/>
            <h2 style={{margin:"14px 0"}}>Join {siteName}</h2>
            <p className="sub">{tagline}</p>
            <a href="/register" className="btn" style={{marginTop:22}}>Get Started <ArrowRight size={17}/></a>
          </div>
        </section>

        <footer className="footer">
          <strong>{siteName.toUpperCase()}</strong><br/>
          {tagline}<br/>
          © {new Date().getFullYear()} {siteName}. All rights reserved.<br/>
          POWERED BY EMPIRE TECH ZONE
        </footer>
      </div>
    </main>
  );
}
