import React from 'react';

const Table = ({
  headers = [],
  data = [],
  renderRow,
  emptyMessage = 'No data available',
  className = ''
}) => {
  return (
    <div className={`w-full overflow-x-auto rounded-xl border border-slate-100 shadow-sm ${className}`}>
      <table className="w-full border-collapse text-left text-sm text-slate-500">
        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
          <tr>
            {headers.map((header, idx) => (
              <th key={idx} scope="col" className="px-6 py-4 font-semibold">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {data.length > 0 ? (
            data.map((item, idx) => (
              renderRow ? (
                renderRow(item, idx)
              ) : (
                <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                  {Object.values(item).map((val, cellIdx) => (
                    <td key={cellIdx} className="px-6 py-4 text-slate-700">
                      {val}
                    </td>
                  ))}
                </tr>
              )
            ))
          ) : (
            <tr>
              <td colSpan={headers.length || 1} className="px-6 py-8 text-center text-slate-400">
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
