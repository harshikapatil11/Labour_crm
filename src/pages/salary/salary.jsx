import { useEffect, useState } from "react";
import axios from "axios";

const BASE_URL = "https://www.test.scorpionlogistics.qa/api/";

export default function AllSalaries() {
  const [salaries, setSalaries] = useState([]);
  const [labours, setLabours] = useState([]);
  const [labourId, setLabourId] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [finalSalary, setFinalSalary] = useState("");
  const [editingId, setEditingId] = useState(null);

  // New state for generated details
  const [generatedDetails, setGeneratedDetails] = useState(null);

  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  const fetchSalaries = async () => {
    try {
      const res = await axios.get(`${BASE_URL}salary.php`);
      if (res.data.status) {
        setSalaries(res.data.data);
      }
    } catch (err) {
      console.error("Error fetching salaries:", err);
    }
  };

  const fetchLabours = async () => {
    try {
      const res = await axios.get(`${BASE_URL}get_labours.php`);
      if (res.data.status) {
        setLabours(res.data.data);
      }
    } catch (err) {
      console.error("Error fetching labours:", err);
    }
  };

  useEffect(() => {
    fetchSalaries();
    fetchLabours();
  }, []);

  const getLabourName = (id) => {
    const labour = labours.find((l) => l.id === parseInt(id));
    return labour ? labour.name : `ID ${id}`;
  };

  const handleSubmit = async () => {
    if (!labourId || !month || !year) {
      alert("Please fill all fields");
      return;
    }

    try {
      if (editingId) {
        const res = await axios.post(`${BASE_URL}salary.php`, {
          _method: "PATCH",
          id: editingId,
          final_salary: parseFloat(finalSalary),
        });
        alert(res.data.message);
      } else {
        const res = await axios.post(`${BASE_URL}salary.php`, {
          labour_id: parseInt(labourId),
          month: parseInt(month),
          year: parseInt(year),
        });

        if (res.data.status) {
          setGeneratedDetails(res.data.data); // set calculation breakdown
        }

        alert(res.data.message);
      }

      // Clear form
      setEditingId(null);
      setLabourId("");
      setMonth("");
      setYear("");
      setFinalSalary("");
      setGeneratedDetails(null);
      fetchSalaries();
    } catch (err) {
      console.error("Error submitting salary:", err);
    }
  };

  const handleEdit = (row) => {
    setEditingId(row.id);
    setFinalSalary(row.final_salary);
  };

  const paginatedData = salaries.slice((page - 1) * itemsPerPage, page * itemsPerPage);
  const totalPages = Math.ceil(salaries.length / itemsPerPage);

  return (
    <div className="p-4 bg-white text-gray-800 text-[12px] space-y-4">
      <h1 className="text-sm font-bold text-indigo-700">Salary Manager</h1>

      {/* Form */}
      <div className="bg-indigo-50 border border-indigo-200 p-3 rounded">
        <div className="grid grid-cols-1 sm:grid-cols-6 gap-2">
          {!editingId && (
            <>
              <select
                value={labourId}
                onChange={(e) => setLabourId(e.target.value)}
                className="p-1 border rounded text-[12px]"
              >
                <option value="">Select Labour</option>
                {labours.map((labour) => (
                  <option key={labour.id} value={labour.id}>
                    {labour.name} (ID: {labour.id})
                  </option>
                ))}
              </select>
              <input
                type="number"
                placeholder="Month (1-12)"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="p-1 border rounded text-[12px]"
              />
              <input
                type="number"
                placeholder="Year"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="p-1 border rounded text-[12px]"
              />
            </>
          )}

          {editingId && (
            <input
              type="number"
              placeholder="Final Salary"
              value={finalSalary}
              onChange={(e) => setFinalSalary(e.target.value)}
              className="p-1 border rounded text-[12px]"
            />
          )}

          <button
            onClick={handleSubmit}
            className="bg-indigo-600 text-white px-2 py-1 rounded hover:bg-indigo-700 text-[12px]"
          >
            {editingId ? "Update" : "Generate"}
          </button>
        </div>

        {/* Generated Breakdown Info */}
        {generatedDetails && (
          <div className="mt-4 p-2 bg-white border rounded text-[12px]">
            <h2 className="text-indigo-600 font-bold mb-1">Generated Salary Details:</h2>
            <ul className="space-y-1">
              <li>Total Days Present: <strong>{generatedDetails.total_days_present}</strong></li>
              <li>Total Hours Worked: <strong>{generatedDetails.total_hours_worked}</strong></li>
              <li>Total Wage: <strong>{generatedDetails.total_wage}</strong></li>
              <li>Advance Deducted: <strong>{generatedDetails.total_advance}</strong></li>
              <li>Final Salary: <strong>{generatedDetails.final_salary}</strong></li>
            </ul>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto border rounded bg-white max-h-[60vh] overflow-y-auto">
        <table className="min-w-full text-[11px] border-collapse">
          <thead className="bg-indigo-100 text-indigo-800">
            <tr>
              <th className="p-2 border">#</th>
              <th className="p-2 border">Labour</th>
              <th className="p-2 border">Month</th>
              <th className="p-2 border">Days</th>
              <th className="p-2 border">Advance</th>
              <th className="p-2 border">Final Salary</th>
              <th className="p-2 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((row, index) => (
              <tr key={row.id} className="hover:bg-indigo-50">
                <td className="p-2 border text-center">{(page - 1) * itemsPerPage + index + 1}</td>
                <td className="p-2 border text-center">{row.name || getLabourName(row.labour_id)}</td>
                <td className="p-2 border text-center">
                  {row.salary_month}/{row.month}
                </td>
                <td className="p-2 border text-center">{row.total_days}</td>
                <td className="p-2 border text-center">{parseFloat(row.advance_amount).toFixed(2)}</td>
                <td className="p-2 border text-center font-semibold">
                  {parseFloat(row.final_salary).toFixed(2)}
                </td>
                <td className="p-2 border text-center">
                  <button
                    onClick={() => handleEdit(row)}
                    className="text-blue-600 hover:underline mr-2"
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
            {paginatedData.length === 0 && (
              <tr>
                <td colSpan="7" className="text-center py-3 text-gray-500">
                  No salary records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-center items-center space-x-2 mt-2">
        <button
          disabled={page === 1}
          onClick={() => setPage((p) => p - 1)}
          className="px-2 py-1 bg-gray-200 rounded disabled:opacity-50"
        >
          Prev
        </button>
        <span className="text-sm">
          Page {page} of {totalPages}
        </span>
        <button
          disabled={page === totalPages}
          onClick={() => setPage((p) => p + 1)}
          className="px-2 py-1 bg-gray-200 rounded disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  );
}
