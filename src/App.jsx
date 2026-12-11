import React from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { SpeedInsights } from '@vercel/speed-insights/react';
import Home from './pages/Home'
import Movies from './pages/Movies'
import Footer from './components/Footer/Footer'
import Navbar from './components/Navbar/Navbar'
import AllDetails from './pages/AllDetails'
import Series from './pages/Series'
import MyList from './pages/MyList'
import Watch from './pages/Watch'
import MyListProvider from './components/MyListProvider'
import Anime from './pages/Anime'

const App = () => {
  const location = useLocation();
  
  return (
    <MyListProvider>
      <div className="bg-black relative text-white min-h-screen flex flex-col">
        <Navbar />

        <main className="grow bg-black pt-16">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<Home />} />
            <Route path="movie/:categorydata?" element={<Movies />} />
            <Route path="series/:categorydata?" element={<Series />} />
            <Route path="anime" element={<Anime />} />
            <Route path="/alldetails/:type/:id" element={<AllDetails />} />
            <Route path="/my-list" element={<MyList />} />
            <Route path="/watch/:type/:id" element={<Watch />} />
          </Routes>
        </main>
        <Footer />
        <SpeedInsights />
      </div>
    </MyListProvider>
  )
}

export default App