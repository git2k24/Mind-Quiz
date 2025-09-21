// frontend/src/components/QuizAnalytics.js
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getQuizAnalytics, handleApiError, getQuizById } from "../services/api";
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const QuizAnalytics = () => {
  const { id } = useParams(); // Get quiz ID from URL
  const [quizTitle, setQuizTitle] = useState("Loading Quiz...");
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        // Fetch quiz details for title
        const quizRes = await getQuizById(id);
        setQuizTitle(quizRes.data.title);

        // Fetch analytics data
        const analyticsRes = await getQuizAnalytics(id);
        setAnalytics(analyticsRes.data);
      } catch (err) {
        handleApiError(err);
        setError("Failed to load quiz analytics.");
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [id]);

  if (loading) {
    return (
      <div className="container mx-auto p-6 text-center">
        <div className="loading"><div className="spinner"></div></div>
        <p>Loading analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-6 text-center text-red-600">
        <p>{error}</p>
        <Link to="/dashboard" className="btn btn-primary mt-4">Back to Dashboard</Link>
      </div>
    );
  }

  if (!analytics || analytics.totalAttempts === 0) {
    return (
      <div className="container mx-auto p-6 text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">{quizTitle} Analytics</h1>
        <p className="text-lg text-gray-600 mb-4">No one has attempted this quiz yet.</p>
        <Link to="/dashboard" className="btn btn-primary mt-4">Back to Dashboard</Link>
      </div>
    );
  }

  // Chart data for average score
  const chartData = {
    labels: ['Average Score'],
    datasets: [
      {
        label: 'Score Percentage',
        data: [analytics.averageScore],
        backgroundColor: 'rgba(75, 192, 192, 0.6)',
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Average Quiz Score',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        title: {
          display: true,
          text: 'Percentage (%)',
        },
      },
    },
  };

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">{quizTitle} Analytics</h1>
        <Link to="/dashboard" className="btn btn-secondary">Back to Dashboard</Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        {/* Overview Card */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">Overview</h2>
          <p className="text-lg text-gray-600">
            Total Attempts: <span className="font-bold text-blue-600">{analytics.totalAttempts}</span>
          </p>
          <p className="text-lg text-gray-600 mt-2">
            Average Score: <span className="font-bold text-green-600">{analytics.averageScore}%</span>
          </p>
        </div>

        {/* Average Score Chart */}
        <div className="bg-white p-6 rounded-lg shadow-md h-96 flex items-center justify-center">
          <Bar data={chartData} options={chartOptions} />
        </div>
      </div>

      {/* Top Incorrect Questions */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">Top Incorrect Questions</h2>
        {analytics.topIncorrectQuestions.length > 0 ? (
          <ol className="list-decimal list-inside space-y-3">
            {analytics.topIncorrectQuestions.map((item, index) => (
              <li key={index} className="text-gray-700">
                <span className="font-semibold">{item.questionText}</span> (Incorrectly answered {item.incorrectCount} times)
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-gray-600">All questions were answered correctly, or not enough data yet!</p>
        )}
      </div>

      {/* Student Results Table */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">All Student Attempts</h2>
        {analytics.studentResults.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Student
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Score (%)
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Attempted At
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {analytics.studentResults.map((result, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {result.username}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {result.score}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(result.attemptedAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-600">No students have taken this quiz yet.</p>
        )}
      </div>
    </div>
  );
};

export default QuizAnalytics;