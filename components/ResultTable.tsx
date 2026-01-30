
import React from 'react';
import { RoofEstimationResult } from '../types';

interface ResultTableProps {
  data: RoofEstimationResult;
}

const ResultTable: React.FC<ResultTableProps> = ({ data }) => {
  const formatLabel = (key: string) => {
    return key.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  const TableSection = ({ title, items, icon }: { title: string, items: Record<string, any>, icon: string }) => (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-8 transition-all hover:shadow-md">
      <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center gap-3">
        <i className={`${icon} text-blue-600 text-xl`}></i>
        <h3 className="font-bold text-slate-800 text-lg">{title}</h3>
      </div>
      <div className="p-0 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <tbody>
            {Object.entries(items).map(([key, value], idx) => (
              <tr key={key} className={`${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'} border-b border-slate-100 last:border-0`}>
                <td className="px-6 py-4 font-medium text-slate-600 w-1/2 align-top">{formatLabel(key)}</td>
                <td className="px-6 py-4 text-slate-900 font-semibold align-top">
                  {typeof value === 'boolean' ? (value ? 'Yes' : 'No') : value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TableSection 
          title="Area Attributes" 
          items={data.roof_area_attributes} 
          icon="fa-solid fa-vector-square" 
        />
        <TableSection 
          title="Measurements (ft)" 
          items={data.roof_measurements_ft} 
          icon="fa-solid fa-ruler-combined" 
        />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TableSection 
          title="Flashing & Components" 
          items={data.flashing_and_components} 
          icon="fa-solid fa-house-chimney" 
        />
        <TableSection 
          title="Gutters & Screens" 
          items={data.gutters_and_screens} 
          icon="fa-solid fa-faucet" 
        />
      </div>

      <div className="bg-blue-50 border border-blue-100 rounded-xl p-6 shadow-inner">
        <h3 className="font-bold text-blue-900 mb-3 flex items-center gap-2">
          <i className="fa-solid fa-circle-info"></i>
          Detailed Topology Description
        </h3>
        <p className="text-blue-800 leading-relaxed italic">
          "{data.detailed_topology_description}"
        </p>
      </div>
    </div>
  );
};

export default ResultTable;
