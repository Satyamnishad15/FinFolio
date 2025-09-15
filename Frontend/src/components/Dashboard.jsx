import React, { useEffect, useState } from 'react';
import Navbar from './Navbar';
import axios from 'axios';
import { AuthData } from '../contexts/AuthHandler';
import { useNavigate } from 'react-router-dom';
import InfoCard from './InfoCard';

const Dashboard = () => {
  


  return (
    <div className='bg-gray-100'>
      <Navbar />


      {/* Top Info Cards */}
      
      <InfoCard/>


      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6 px-4">
        {/* Chart Section */}
        <div className="lg:col-span-2 bg-white rounded shadow p-5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Market Overview</h2>
            <div className="flex gap-2">
              {['1M', '6M', '1Y', 'YTD', 'ALL'].map((range) => (
                <button
                  key={range}
                  className={`text-sm px-2 py-1 rounded-md border ${range === '1Y' ? 'bg-violet-100 text-violet-700 font-semibold' : 'text-gray-600'
                    }`}
                >
                  {range}
                </button>
              ))}
            </div>
          </div>
          <div className="h-[400px] w-full overflow-hidden rounded">
  <iframe
    src="https://www.tradingview.com/embed-widget/mini-symbol-overview/?symbol=NASDAQ%3AIXIC&width=100%25&height=100%25&locale=en&dateRange=1M&colorTheme=light&isTransparent=true&autosize=true"
    width="100%"
    height="100%"
    frameBorder="0"
    allowtransparency="true"
    scrolling="no"
    title="NASDAQ Chart"
  ></iframe>
</div>

        </div>

        {/* Watchlist Section */}
        <div className="bg-white rounded- shadow p-5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">My Watchlist <span className="text-xs text-gray-500 ml-2 bg-gray-100 px-2 py-0.5 rounded-full">15</span></h2>
            <select className="text-sm border border-gray-300 rounded px-2 py-1">
              <option>My Watchlist</option>
            </select>
          </div>

          <ul className="space-y-4 text-sm">
            <li className="flex justify-between items-center">
              <div>
                <p className="font-medium text-gray-800">APPLE INC</p>
                <p className="text-xs text-gray-400">NASDAQ</p>
              </div>
              <div className="text-right">
                <p className="text-red-500 font-semibold">$147.95</p>
                <p className="text-xs text-red-400">-110.60 (30.52%)</p>
              </div>
            </li>
            <li className="flex justify-between items-center">
              <div>
                <p className="font-medium text-gray-800">TESLA INC</p>
                <p className="text-xs text-gray-400">NASDAQ</p>
              </div>
              <div className="text-right">
                <p className="text-green-600 font-semibold">$680.35</p>
                <p className="text-xs text-green-500">+50.10 (5.52%)</p>
              </div>
            </li>
          </ul>
        </div>
      </div>


      {/* Top Gainers & Top Losers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6 px-4 pb-8">
        {/* Top Gainers */}
        <div className="bg-white rounded shadow p-5">
          <h2 className="text-lg font-semibold mb-4">Top Gainers</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-gray-500 border-b">
                <tr>
                  <th className="py-2">Company</th>
                  <th className="py-2">Price</th>
                  <th className="py-2">Change</th>
                  <th className="py-2">% Change</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { name: "RELIANCE", price: 2450.25, change: 90.45, percent: 3.83 },
                  { name: "TCS", price: 3570.10, change: 112.75, percent: 3.26 },
                  { name: "INFY", price: 1510.80, change: 42.15, percent: 2.87 },
                ].map((stock, i) => (
                  <tr key={i} className="border-gray-500 border-b hover:bg-gray-50">
                    <td className="py-2">{stock.name}</td>
                    <td className="py-2">₹{stock.price}</td>
                    <td className="py-2 text-green-600 font-medium">+{stock.change}</td>
                    <td className="py-2 text-green-600">+{stock.percent}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Losers */}
        <div className="bg-white rounded shadow p-5">
          <h2 className="text-lg font-semibold mb-4">Top Losers</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-gray-500 border-b">
                <tr>
                  <th className="py-2">Company</th>
                  <th className="py-2">Price</th>
                  <th className="py-2">Change</th>
                  <th className="py-2">% Change</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { name: "ZOMATO", price: 130.25, change: -7.30, percent: -5.30 },
                  { name: "PAYTM", price: 620.80, change: -25.50, percent: -3.94 },
                  { name: "YESBANK", price: 18.45, change: -0.65, percent: -3.40 },
                ].map((stock, i) => (
                  <tr key={i} className="border-gray-500 border-b hover:bg-gray-50">
                    <td className="py-2">{stock.name}</td>
                    <td className="py-2">₹{stock.price}</td>
                    <td className="py-2 text-red-500 font-medium">{stock.change}</td>
                    <td className="py-2 text-red-500">{stock.percent}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>


    </div>
  );
};

export default Dashboard;
