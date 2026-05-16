let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let currentFilter = "all";
let chart;

function addTransaction() {
  let desc = document.getElementById("desc").value;
  let amount = document.getElementById("amount").value;
  let type = document.getElementById("type").value;

  if (desc === "" || amount === "") return;

  let transaction = {
    desc,
    amount: parseInt(amount),
    type
  };

  transactions.push(transaction);
  
  // Reset form nhập sau khi thêm thành công
  document.getElementById("desc").value = "";
  document.getElementById("amount").value = "";
  
  saveData();
  render();
}

function render() {
  let list = document.getElementById("list");
  list.innerHTML = "";

  let balance = 0;
  let income = 0;
  let expense = 0;

  // Tính toán tổng số tiền trước khi lọc để dashboard luôn hiển thị đúng thông số tổng
  transactions.forEach(t => {
    if (t.type === "income") {
      income += t.amount;
    } else {
      expense += t.amount;
    }
  });
  balance = income - expense;

  // Lọc và hiển thị danh sách
  transactions
  .filter(t => currentFilter === "all" || t.type === currentFilter)
  .forEach((t) => {
    // Tìm index thật trong mảng gốc transactions để xóa cho đúng
    let originalIndex = transactions.indexOf(t); 

    let li = document.createElement("li");
    li.classList.add(t.type);

    li.innerHTML = `
      ${t.desc}
      <span>
        ${t.type === "income" ? "+" : "-"}${t.amount.toLocaleString()} VND
        <button onclick="deleteTransaction(${originalIndex})">❌</button>
      </span>
    `;
    list.appendChild(li);
  });

  // Cập nhật lên giao diện (Thêm toLocaleString() để hiển thị số có dấu phẩy cho đẹp, ví dụ: 10,000 VND)
  document.getElementById("balance").innerText = balance.toLocaleString() + " VND";
  document.getElementById("total-income").innerText = income.toLocaleString() + " VND";
  document.getElementById("total-expense").innerText = expense.toLocaleString() + " VND";

  drawChart();
}

function deleteTransaction(index) {
  transactions.splice(index, 1);
  saveData();
  render();
}

function saveData() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
} 

function drawChart() {
  let income = 0;
  let expense = 0;

  transactions.forEach(t => {
    if (t.type === "income") income += t.amount;
    else expense += t.amount;
  });

  let chartElement = document.getElementById("myChart");
  if (!chartElement) return; // Bảo vệ nếu canvas chưa load kịp

  let ctx = chartElement.getContext("2d");

  if (chart) {
    chart.destroy(); 
  }

  // Nếu chưa có dữ liệu, vẽ biểu đồ rỗng tránh bị crash giao diện Chart.js
  let dataChart = [income, expense];
  if (income === 0 && expense === 0) dataChart = [1, 0]; // Mặc định hiển thị vùng trống màu xám nếu thích

  chart = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: ["Thu", "Chi"],
      datasets: [{
        data: dataChart,
        backgroundColor: ["#22c55e", "#ef4444"]
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false
    }
  });
}

function toggleDarkMode() {
  let body = document.body;
  body.classList.toggle("dark");
  
  let mode = body.classList.contains("dark") ? "dark" : "light";
  localStorage.setItem("theme", mode);
  updateButton();
}

function loadTheme() {
  let theme = localStorage.getItem("theme") || "light"; // Mặc định ban đầu nên là light cho dễ nhìn
  if (theme === "dark") {
    document.body.classList.add("dark");
  } else {
    document.body.classList.remove("dark");
  }
  updateButton();
}

function setFilter(type) {
  currentFilter = type;
  render();
}

// Khởi chạy khi trang tải xong
document.addEventListener("DOMContentLoaded", () => {
  loadTheme();
  render();
});