import React from 'react';

const SummaryCard = ({ icon, text, number, color = 'bg-teal-600' }) => {
  return (
    <div className="flex items-center rounded-lg shadow-md bg-white p-4 space-x-4 hover:shadow-lg transition duration-200">
      <div className={`text-3xl flex justify-center items-center text-white w-14 h-14 rounded-full ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-500">{text}</p>
        <p className="text-2xl font-bold text-gray-800">{number}</p>
      </div>
    </div>
  );
};

export default SummaryCard;
