import React from "react";
import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, Title, Tooltip, Legend, ArcElement } from "chart.js";
ChartJS.register(Title, Tooltip, Legend, ArcElement);

const PieChart = ({title, labels, values, colors}) => {
    const data = {
        labels: labels,
        datasets: [
            {
                label: title,
                data: values,
                backgroundColor: colors,
            },
        ],
    };

    const options = {
        responsive: true,
        plugins: {
            legend: {
                position: "top",
            },
            title: {
                display: true,
                text: title,
            },
        },
    };

    return <Pie data = {data} options={options} />;
}

export default PieChart;