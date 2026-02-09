// import React from 'react';

// interface CategoriesSectionProps {
//   selectedCategory: string;
//   setSelectedCategory: (category: string) => void;
// }

// export default function CategoriesSection({
//   selectedCategory,
//   setSelectedCategory
// }: CategoriesSectionProps) {
//   const categories = [
//     { name: 'All', value: 'all' },
//     { name: 'Mens', value: 'Mens' },
//     { name: 'Womens', value: 'Womens' },
//     { name: 'Hats', value: 'Hats' },
//     { name: 'Trainers', value: 'Trainers' },
//     { name: 'Jackets', value: 'Jackets' },
    
//   ];

//   return (
//     <section className="py-20 px-4 ">
//       <div className="max-w-7xl mx-auto">
//         <div className="text-center mb-14">
//           <h2 className="text-4xl font-bold text-gray-900 mb-3">
//             Explore Categories
//           </h2>
//           <p className="text-lg text-gray-600">
//             Discover our curated collections
//           </p>
//         </div>

//         <div className="flex flex-wrap justify-center gap-6">
//           {categories.map((category) => (
//             <button
//               key={category.value}
//               onClick={() => setSelectedCategory(category.value)}
//               className={`px-8 py-3.5 rounded-full text-lg font-medium transition-all duration-300
//                 ${
//                   selectedCategory === category.value
//                     ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-xl'
//                     : 'bg-white text-gray-600 hover:text-gray-900 shadow-md hover:shadow-lg'
//                 }
//                 hover:-translate-y-1 active:translate-y-0 border border-gray-200/80
//                 hover:border-transparent relative overflow-hidden group`}
//             >
//               {/* Hover effect layer */}
//               <div className={`absolute inset-0 bg-gradient-to-r from-blue-50/20 to-indigo-50/20 
//                 opacity-0 group-hover:opacity-100 transition-opacity duration-300 
//                 ${selectedCategory === category.value ? 'hidden' : ''}`} />
              
//               {category.name}
              
//               {/* Active indicator */}
//               {selectedCategory === category.value && (
//                 <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-1.5 bg-white/90 rounded-full" />
//               )}
//             </button>
//           ))}
//         </div>
//       </div>
//     </section>
//   );
// }