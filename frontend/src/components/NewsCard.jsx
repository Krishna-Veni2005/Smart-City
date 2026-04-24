import React, { useState, useEffect } from 'react';

export default function NewsCard() {
  const [news, setNews] = useState([]);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const apiKey = import.meta.env.VITE_NEWS_API_KEY;
        const res = await fetch(
          `https://newsapi.org/v2/top-headlines?country=in&apiKey=${apiKey}`
        );
        const json = await res.json();
        const articles = json.articles.slice(0, 5).map((a, i) => ({
          id: i,
          title: a.title,
          url: a.url,
        }));
        setNews(articles);
      } catch (err) {
        console.error('News fetch failed:', err);
        setNews([{ id: 0, title: 'Could not load news. Check your API key.', url: '#' }]);
      }
    };
    fetchNews();
  }, []);

  return (
    <div className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md h-full">
      <h3 className="mb-4 text-xl font-semibold text-slate-800 flex items-center gap-2">
        <span className="text-orange-500">📰</span> Local News
      </h3>
      {news.length === 0 ? (
        <p className="text-sm text-slate-500 animate-pulse">Fetching latest headlines...</p>
      ) : (
        <ul className="space-y-4">
          {news.map(item => (
            <li key={item.id}>
              <a href={item.url} target="_blank" rel="noreferrer"
                 className="text-sm text-slate-700 leading-tight hover:text-indigo-600 transition-colors border-b border-slate-50 pb-3 last:border-0 block">
                {item.title}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
