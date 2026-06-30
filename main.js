/**
 * ========================================================
 * Expense Tracker App — main.js
 * ========================================================
 * Tulis seluruh kode JavaScript kamu di sini.
 */

// TODO [Basic] Buat variabel array untuk menyimpan semua data transaksi, contoh: let transactions = []
let transactions = [];
let editingId = null;
const TRANSACTION_UPDATE = "transaction:update";
// TODO [Basic] Buat fungsi untuk menghasilkan ID unik secara otomatis, contoh: gunakan +new Date()
function generateId() {
  return +new Date();
}

/**
 * ========================================================
 * Kriteria 1: Memanipulasi DOM untuk Form dan Daftar Transaksi
 * ========================================================
 */
// TODO [Basic] Ambil elemen kontainer incomeList dan expenseList dari DOM
const incomeList = document.getElementById("incomeList");
const expenseList = document.getElementById("expenseList");
/**
 * TODO [Basic]:
 * Buat fungsi untuk menampilkan (render) semua transaksi ke layar:
 *  - Kosongkan kontainer terlebih dahulu sebelum mengisi ulang
 *  - Gunakan perulangan, buat setiap elemen kartu dengan document.createElement()
 *  - Pastikan setiap elemen memiliki atribut data-testid yang sesuai (lihat panduan di rubrik)
 *  - Masukkan kartu ke kontainer yang tepat: income → incomeList, expense → expenseList
 */
function renderTransactions(data = transactions) {
  incomeList.innerHTML = "";
  expenseList.innerHTML = "";

  for (const transaction of data) {
    const card = document.createElement("div");
    const title = document.createElement("h3");
    const amount = document.createElement("p");
    const date = document.createElement("p");
    const type = document.createElement("p");
    const containerButton = document.createElement("div");
    const editButton = document.createElement("button");
    const editTypeButton = document.createElement("button");
    const deleteButton = document.createElement("button");

    card.setAttribute("data-testid", "transactionItem");

    title.setAttribute("data-testid", "transactionItemTitle");
    title.innerText = transaction.title;

    amount.setAttribute("data-testid", "transactionItemAmount");
    amount.innerText = `Nominal: Rp${transaction.amount}`;

    date.setAttribute("data-testid", "transactionItemDate");
    date.innerText = `Tanggal: ${transaction.date}`;

    type.setAttribute("data-testid", "transactionItemType");
    if (transaction.type === "income") {
      type.innerText = "Tipe: Pemasukan";
    } else {
      type.innerText = "Tipe: Pengeluaran";
    }

    editTypeButton.setAttribute("data-testid", "transactionItemEditTypeButton");
    editTypeButton.innerText = "Ubah Tipe";
    editTypeButton.addEventListener("click", function () {
      if (transaction.type === "income") {
        transaction.type = "expense";
      } else {
        transaction.type = "income";
      }

      saveData();

      document.dispatchEvent(new Event(TRANSACTION_UPDATE));
    });

    editButton.innerText = "Edit";
    editButton.addEventListener("click", function () {
      titleInput.value = transaction.title;
      amountInput.value = transaction.amount;
      dateInput.value = transaction.date;
      typeInput.value = transaction.type;

      editingId = transaction.id;
    });

    deleteButton.setAttribute("data-testid", "transactionItemDeleteButton");
    deleteButton.innerText = "Hapus";
    deleteButton.addEventListener("click", function () {
      transactions = transactions.filter((item) => item.id !== transaction.id);

      saveData();

      document.dispatchEvent(new Event(TRANSACTION_UPDATE));
    });
    containerButton.append(editButton, editTypeButton, deleteButton);

    card.append(title, amount, date, type, containerButton);

    if (transaction.type === "income") {
      incomeList.append(card);
    } else {
      expenseList.append(card);
    }
  }
}

// TODO [Basic] Tambahkan event listener 'submit' pada form, panggil e.preventDefault() di dalamnya
// TODO [Basic] Di dalam handler submit, ambil nilai input lalu tambahkan sebagai objek transaksi baru ke array
const transactionForm = document.getElementById("transactionForm");
const titleInput = document.getElementById("transactionFormTitleInput");
const amountInput = document.getElementById("transactionFormAmountInput");
const dateInput = document.getElementById("transactionFormDateInput");
const typeInput = document.getElementById("transactionFormTypeSelect");

transactionForm.addEventListener("submit", function (event) {
  event.preventDefault();

  if (titleInput.value === "") {
    alert("Keterangan Tidak Boleh Kosong");
    return;
  }

  if (Number(amountInput.value) < 1) {
    alert("Nominal harus lebih dari 0");
    return;
  }

  if (editingId === null) {
    const transaction = {
      id: generateId(),
      title: titleInput.value,
      amount: Number(amountInput.value),
      date: dateInput.value,
      type: typeInput.value,
    };

    transactions.push(transaction);
  } else {
    const index = transactions.findIndex(function (item) {
      return item.id === editingId;
    });

    if (index !== -1) {
      transactions[index] = {
        id: editingId,
        title: titleInput.value,
        amount: Number(amountInput.value),
        date: dateInput.value,
        type: typeInput.value,
      };
    }

    editingId = null;
  }

  saveData();

  document.dispatchEvent(new Event(TRANSACTION_UPDATE));

  transactionForm.reset();
});

/**
 * TODO [Skilled]:
 * Tambahkan validasi input sebelum menyimpan data:
 *  - Tampilkan alert() dan hentikan proses jika judul kosong
 *  - Tampilkan alert() dan hentikan proses jika nominal kurang dari 1
 */

/**
 * TODO [Advanced]:
 * Setiap kali data transaksi berubah, perbarui Panel Dasbor:
 *  - Hitung total pemasukan, total pengeluaran, dan saldo (pemasukan - pengeluaran)
 *  - Tampilkan hasilnya ke elemen yang sesuai di HTML
 */

function updateDashboard() {
  const balanceElement = document.querySelector(".tracker-summary__balance-amount");
  const incomeElement = document.querySelector(".tracker-summary__stat-amount--income");
  const expenseElement = document.querySelector(".tracker-summary__stat-amount--expense");

  const totalIncome = transactions.reduce(function (total, transaction) {
    if (transaction.type === "income") {
      return total + transaction.amount;
    }
    return total;
  }, 0);

  const totalExpense = transactions.reduce(function (total, transaction) {
    if (transaction.type === "expense") {
      return total + transaction.amount;
    }
    return total;
  }, 0);

  const balance = totalIncome - totalExpense;

  incomeElement.innerText = `Rp ${totalIncome}`;
  expenseElement.innerText = `Rp ${totalExpense}`;
  balanceElement.innerText = `Rp ${balance}`;
}

/**
 * ========================================================
 * Kriteria 2: Mengelola Penyimpanan Data (Web Storage API)
 * ========================================================
 */
/**
 * TODO [Basic]:
 * Data transaksi disimpan ke localStorage menggunakan JSON.stringify(), dan dimuat kembali saat halaman dibuka menggunakan JSON.parse().
 *  - Tombol "Hapus" berfungsi: transaksi yang dihapus langsung hilang dari layar dan dari localStorage.
 */
const storageKey = "TRANSACTION";

function saveData() {
  localStorage.setItem(storageKey, JSON.stringify(transactions));
}

function loadData() {
  const data = localStorage.getItem(storageKey);

  if (data) {
    transactions = JSON.parse(data);
  }
}

window.addEventListener("load", function () {
  loadData();
  document.dispatchEvent(new Event(TRANSACTION_UPDATE));
});

/**
 * TODO [Skilled]:
 * Tombol "Edit" berfungsi: saat ditekan, formulir (#transactionForm) secara otomatis terisi dengan data transaksi yang dipilih.
 *  - Pengguna dapat mengubah data lalu menyimpan perubahan.
 *  - Formulir kembali ke mode "Tambah" setelah pembaruan selesai.
 */

/**
 * TODO [Advanced]:
 * Gunakan Custom Event sebagai penghubung antara perubahan data dan pembaruan tampilan:
 *  - Kirim sinyal dengan document.dispatchEvent(new Event('transaction:updated')) setiap kali data berubah
 *  - Pasang satu listener untuk event tersebut yang memanggil fungsi render dan update dasbor
 */
document.addEventListener(TRANSACTION_UPDATE, function () {
  renderTransactions();
  updateDashboard();
});
/**
 * ========================================================
 * Kriteria 3: Fitur Interaktif (Pindah Kategori dan Pencarian)
 * ========================================================
 */
/**
 * TODO [Basic]:
 * Tambahkan tombol "Ubah Tipe" pada setiap kartu transaksi:
 *  - Saat diklik, ubah tipe transaksi: 'income' → 'expense' atau 'expense' → 'income'
 *  - Simpan perubahan ke localStorage dan perbarui tampilan
 */

/**
 * TODO [Skilled]:
 * Tambahkan event listener 'input' pada kolom pencarian:
 *  - Filter array transaksi berdasarkan kecocokan kata kunci dengan judul transaksi
 *  - Tampilkan hanya transaksi yang judulnya mengandung kata kunci tersebut
 */
const searchInput = document.getElementById("searchTransactionFormTitleInput");
searchInput.addEventListener("input", function () {
  const keyword = searchInput.value.trim();

  if (keyword === "") {
    renderTransactions();
    return;
  }

  const filteredTransactions = transactions.filter(function (transaction) {
    return transaction.title.toLowerCase().includes(keyword.toLowerCase());
  });
  renderTransactions(filteredTransactions);
});

/**
 * TODO [Advanced]:
 * Pastikan fitur pencarian berjalan dengan baik di semua kondisi:
 *  - Saat kolom pencarian dikosongkan, tampilkan kembali seluruh daftar transaksi
 */
