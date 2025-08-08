import React from "react";
import { Bar } from "react-chartjs-2";
import { Chart as ChartJS, Title, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from "chart.js";

ChartJS.register(Title, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const BarChart = ({ title, labels=[], values=[], colors=[] }) => {
    const datasets = labels.map((label, index) => ({
        label,
        data: [values[index]??0],
        backgroundColor: colors[index]?? "#ccc",
    })
    )
    
    const data = {
        labels: [""],
        datasets,
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        animation: {
            duration: 0
        },
        plugins: {
            legend: {
                position: "top",
            },
            title: {
                display: true,
                text: title,
            },
        },
        scales: {
            y: {
                beginAtZero: true,
            },
        },
    };

    return <Bar data={data} options={options} style={{ width: "100%", height: "100%"}} />;
}

export default BarChart;