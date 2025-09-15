import React from 'react'
import Mainpic from '../assets/image.png'
import Navbar from '../components/Landing_Navbar'
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import { useNavigate } from "react-router-dom";
const Landingpage = () => {
const navigate = useNavigate();
  return (
    <>

        <div className='w-full' >
            <Navbar/>
            <div className="flex justify-center items-center mt-20">

                <img 
                src={Mainpic} 
                alt="Landing" 
                className="w-1/2 object-contain hidden sm:block"
                />
            </div>
            <div className='md:pt-25'>
                <h1 className='text-4xl font-semibold text-gray-700 font-inter text-center  md:mt-10'>Invest in Everything</h1>
                <p className='text-center font-inter  text-gray-500 pt-2'>Online platform to invest in stocks, derivatives, mutual funds, ETFs, bonds, and more.</p>
                <div className="text-center mt-6">
                <button className="bg-violet-800 cursor-pointer font-inter hover:bg-violet-900 text-white font-medium py-2 px-6 rounded transition duration-200"
                onClick={()=>navigate("/Signup")}>
                    Sign up for free
                </button>
                </div>
            </div>
            
      
            <div className="bg-gray-50 py-30 px-20 md:px-20 font-inter ">
      
            <div className="max-w-5xl mx-auto space-y-12  grid grid-cols-1 md:grid-cols-2 gap-5 gap-x-3">

                <div>
                <h2 className="text-xl md:text-3xl font-semibold text-gray-800">Built for Market Intelligence</h2>
                <p className="text-gray-600 mt-2">
                    Whether you're tracking equities or analyzing F&O trends, FinFolio helps you take smarter decisions, faster.
                </p>
                </div>

                <div>
                <h2 className="text-xl md:text-3xl font-semibold text-gray-800">Trusted by Smart Investors</h2>
                <p className="text-gray-600 mt-2">
                    Used by active traders and learners alike, FinFolio puts market clarity first — with zero distractions.
                </p>
                </div>

                <div>
                <h2 className="text-xl md:text-3xl font-semibold text-gray-800">No Noise, Just Signal</h2>
                <p className="text-gray-600 mt-2">
                    No gimmicks or spammy alerts. Just clean visualizations and powerful insights at your fingertips.
                </p>
                </div>

                <div>
                <h2 className="text-xl md:text-3xl font-semibold text-gray-800">The FinFolio Ecosystem</h2>
                <p className="text-gray-600 mt-2">
                    From sentiment analysis to portfolio tools, FinFolio evolves with you — not the other way around.
                </p>
                </div>

            </div>
            </div>

            <div className=''>
                <h1 className='text-4xl font-semibold text-gray-700 font-inter text-center '>Open an Account</h1>
                <p className='text-center font-inter  text-gray-500 pt-2'>Online platform to invest in stocks, derivatives, mutual funds, ETFs, bonds, and more.</p>
                <div className="text-center mt-6">
                <button className="bg-violet-800 cursor-pointer hover:bg-violet-900 text-white font-medium py-2 px-6 rounded transition duration-200"
                onClick={()=>navigate("/Signup")}
                >
                    Open my account
                </button>
                </div>
            </div>

            {/*Footer*/}

            <footer className="bg-gray-100 text-gray-700 font-inter border-t border-gray-200 mt-16">
      <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">



              {/* Brand Section */}
              <div>
                <h2 className="text-xl font-bold text-violet-800">FinFolio</h2>
                <p className="mt-2 text-sm">
                  Your trusted Analyzer. Built for clarity, speed, and smarter decisions.
                </p>
              </div>

              {/* Quick Links */}
              <div>
                
                <h3 className="text-lg font-semibold mb-3">Quick Links</h3>
                <ul className="space-y-2 text-sm">
                  <li><a href="#" className="hover:text-blue-600 transition">Home</a></li>
                  <li><a href="#" className="hover:text-blue-600 transition">Features</a></li>
                  <li><a href="#" className="hover:text-blue-600 transition">Contact</a></li>
                  <li><a href="#" className="hover:text-blue-600 transition">Privacy Policy</a></li>
                </ul>
              </div>

              {/* Social + Contact */}
              <div>
                <h3 className="text-lg font-semibold mb-3">Connect</h3>
                <div className="flex space-x-4">
                  <a href="https://github.com/" target="_blank" rel="noopener noreferrer">
                      <FaGithub className="text-2xl hover:text-violet-800" />            </a>
                  <a href="https://linkedin.com/" target="_blank" rel="noopener noreferrer">
                      <FaLinkedin className="text-2xl hover:text-violet-800" />            </a>
                </div>
              </div>

            </div>

            {/* Bottom Bar */}
            <div className="text-center text-xs text-gray-500 py-4 border-t border-gray-200">
              © {new Date().getFullYear()} FinFolio. All rights reserved.
            </div>
        </footer>
      </div>
    </>
  )
}

export default Landingpage
