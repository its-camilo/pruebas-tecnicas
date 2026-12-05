import React from 'react';
import { Twitter, Facebook, Linkedin, MapPin, Phone, Mail, Play, Menu } from 'lucide-react';

interface FeatureProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const FeatureItem = ({ icon, title, description }: FeatureProps) => (
  <div className="flex flex-col items-center text-center px-4">
    <div className="text-blue-500 mb-4">
      {icon}
    </div>
    <h3 className="text-lg font-bold text-slate-800 mb-3 whitespace-pre-line">
      {title}
    </h3>
    <p className="text-slate-600 text-sm leading-relaxed max-w-[240px]">
      {description}
    </p>
  </div>
);

const App = () => {
  const navLinks = ["Home", "Product", "Pricing", "About", "Contact"];

  const features = [
    {
      icon: (
        <svg width="32" height="32" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="15" cy="15" r="10" fill="#2196F3" />
          <rect x="20" y="20" width="15" height="15" fill="#2196F3" />
        </svg>
      ),
      title: "OpenType features\nVariable fonts",
      description: "Slate helps you see how many more days you need to work to reach your financial goal."
    },
    {
      icon: (
        <svg width="32" height="32" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M30 5L35 10L15 30L5 35L10 25L30 5Z" stroke="#2196F3" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
      title: "Design with real data",
      description: "Slate helps you see how many more days you need to work to reach your financial goal."
    },
    {
      icon: (
        <svg width="32" height="32" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M5 35L15 25M15 25L35 5M15 25L20 30M35 5L30 10" stroke="#2196F3" strokeWidth="3" strokeLinecap="round" />
        </svg>
      ),
      title: "Fastest way to\ntake action",
      description: "Slate helps you see how many more days you need to work to reach your financial goal."
    }
  ];

  const footerSections = [
    {
      title: "Pages",
      links: ["Home", "Product", "Pricing", "About", "Contact"]
    },
    {
      title: "Tomothy",
      links: ["Eleanor Edwards", "Ted Robertson", "Annette Russell", "Jennie Mckinney", "Gloria Richards"]
    },
    {
      title: "Jane Black",
      links: ["Philip Jones", "Product", "Colleen Russell", "Marvin Hawkins", "Bruce Simmons"]
    }
  ];

  return (
    <div className="min-h-screen bg-white font-sans text-slate-800">
      {/* Hero Section */}
      <section className="relative h-[850px] overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center z-0"
          style={{
            backgroundImage: `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url('https://csspicker.dev/api/image/?q=team+working+laptop&image_type=photo')`,
            clipPath: 'polygon(0 0, 100% 0, 100% 80%, 50% 100%, 0 80%)'
          }}
        />

        <nav className="relative z-10 flex justify-between items-center px-6 md:px-12 py-8 max-w-7xl mx-auto">
          <div className="hidden md:flex gap-8">
            {navLinks.map(link => (
              <a key={link} href="#" className="text-white text-sm font-medium hover:opacity-80 transition-opacity">{link}</a>
            ))}
          </div>

          <div className="flex items-center gap-2 md:absolute md:left-1/2 md:-translate-x-1/2">
            <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
              <div className="w-4 h-4 bg-blue-500 rounded-sm rotate-45"></div>
            </div>
            <span className="text-white font-bold text-xl tracking-widest">FIGMA LAND</span>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden md:flex gap-6">
              <Twitter className="text-white w-5 h-5 cursor-pointer" />
              <Facebook className="text-white w-5 h-5 cursor-pointer" />
              <Linkedin className="text-white w-5 h-5 cursor-pointer" />
            </div>
            <Menu className="md:hidden text-white w-8 h-8 cursor-pointer" />
          </div>
        </nav>

        <div className="relative z-10 flex flex-col items-center justify-center h-full text-center px-4 -mt-32">
          <h1 className="text-white text-6xl font-bold mb-8 max-w-4xl leading-tight">
            The best products start with Figma
          </h1>
          <p className="text-white text-xl mb-12 max-w-2xl opacity-90 leading-relaxed">
            Most calendars are designed for teams. Slate is designed for freelancers
          </p>
          <button className="bg-blue-500 hover:bg-blue-600 text-white px-14 py-4 rounded-full text-lg font-semibold transition-all shadow-lg">
            Try For Free
          </button>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-32 px-4 max-w-7xl mx-auto">
        <div className="text-center mb-20">
          <h2 className="text-5xl text-slate-800 mb-6">Features</h2>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Most calendars are designed for teams.<br />Slate is designed for freelancers
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-12 mb-32">
          {features.map((f, i) => (
            <FeatureItem key={i} {...f} />
          ))}
        </div>

        <div className="relative max-w-5xl mx-auto group">
          <div className="absolute -inset-4 bg-blue-500/5 rounded-[40px] blur-2xl"></div>
          <div className="relative rounded-[40px] overflow-hidden shadow-2xl aspect-video">
            <img
              src="https://csspicker.dev/api/image/?q=woman+tablet+office&image_type=photo"
              alt="Video Preview"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/10">
              <button className="w-24 h-24 bg-blue-500 rounded-full flex items-center justify-center text-white hover:scale-110 transition-transform shadow-2xl">
                <Play fill="currentColor" size={40} className="ml-1" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-32 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-24">
            <h2 className="text-5xl text-slate-800 mb-6">Contact Us</h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Most calendars are designed for teams.<br />Slate is designed for freelancers
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-16 items-start max-w-6xl mx-auto">
            {/* Form Card */}
            <div className="lg:col-span-5 bg-white rounded-3xl p-10 shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-slate-50">
              <h3 className="text-center font-bold text-xl mb-10">Contact Us</h3>
              <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
                <input
                  type="text"
                  placeholder="Your Name"
                  className="w-full px-8 py-5 bg-slate-50 border border-slate-100 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                />
                <input
                  type="email"
                  placeholder="Your Email"
                  className="w-full px-8 py-5 bg-slate-50 border border-slate-100 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                />
                <textarea
                  placeholder="Your Message"
                  rows={5}
                  className="w-full px-8 py-5 bg-slate-50 border border-slate-100 rounded-3xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none transition-all"
                ></textarea>
                <button className="bg-blue-500 text-white px-12 py-4 rounded-full font-semibold hover:bg-blue-600 transition-all shadow-md">
                  Send
                </button>
              </form>
            </div>

            {/* Info & Map */}
            <div className="lg:col-span-7 space-y-12">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="flex flex-col items-center gap-3">
                  <MapPin className="text-blue-500 w-6 h-6" />
                  <p className="text-xs text-slate-600 leading-tight">6386 Spring St undefined Anchorage,<br />Georgia 12473 United States</p>
                </div>
                <div className="flex flex-col items-center gap-3">
                  <Phone className="text-blue-500 w-6 h-6" />
                  <p className="text-xs text-slate-600">(843) 555-0130</p>
                </div>
                <div className="flex flex-col items-center gap-3">
                  <Mail className="text-blue-500 w-6 h-6" />
                  <p className="text-xs text-slate-600">willie.jennings@example.com</p>
                </div>
              </div>

              <div className="rounded-2xl overflow-hidden shadow-lg h-[320px] border border-slate-100">
                <img
                  src="https://csspicker.dev/api/image/?q=map+location+city&image_type=vector"
                  alt="Map"
                  className="w-full h-full object-cover opacity-80"
                />
              </div>

              <div className="flex gap-6 justify-start">
                <Twitter className="text-blue-400 w-6 h-6 cursor-pointer hover:scale-110 transition-transform" />
                <Facebook className="text-blue-600 w-6 h-6 cursor-pointer hover:scale-110 transition-transform" />
                <Linkedin className="text-blue-700 w-6 h-6 cursor-pointer hover:scale-110 transition-transform" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#252B42] text-white py-24 px-12">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-16">
          <div className="lg:col-span-8 grid grid-cols-3 gap-8">
            {footerSections.map((section, i) => (
              <div key={i}>
                <h4 className="font-bold text-lg mb-8">{section.title}</h4>
                <ul className="space-y-4">
                  {section.links.map((link, j) => (
                    <li key={j} className="text-sm opacity-80 hover:opacity-100 cursor-pointer transition-opacity">
                      {link}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4 space-y-8">
            <div className="flex items-start gap-4">
              <MapPin className="w-6 h-6 text-white" />
              <p className="text-sm opacity-80">7480 Mockingbird Hill undefined</p>
            </div>
            <div className="flex items-center gap-4">
              <Phone className="w-6 h-6 text-white" />
              <p className="text-sm opacity-80">(239) 555-0108</p>
            </div>
            <div className="flex gap-6 pt-4">
              <Twitter className="w-7 h-7 cursor-pointer opacity-80 hover:opacity-100 transition-opacity" />
              <Facebook className="w-7 h-7 cursor-pointer opacity-80 hover:opacity-100 transition-opacity" />
              <Linkedin className="w-7 h-7 cursor-pointer opacity-80 hover:opacity-100 transition-opacity" />
            </div>
          </div>
        </div>
      </footer>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        body {
          font-family: 'Inter', sans-serif;
        }
      `}</style>
    </div>
  );
};

export default App;