let cart = [];
let itemCounter = 0;

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    updateDateTime();
    setInterval(updateDateTime, 1000);
});

document.getElementById('itemForm').addEventListener('submit', function(e) {
    e.preventDefault();
    addItem();
});

function updateDateTime() {
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    };
    document.getElementById('dateTime').textContent = now.toLocaleDateString('id-ID', options);
}

function addItem() {
    const nama = document.getElementById('namaBarang').value.trim();
    const harga = parseFloat(document.getElementById('hargaBarang').value);
    const jumlah = parseInt(document.getElementById('jumlahBarang').value);
    
    if (nama && harga > 0 && jumlah > 0) {
        const item = {
            id: ++itemCounter,
            nama: nama,
            harga: harga,
            jumlah: jumlah,
            subtotal: harga * jumlah
        };
        
        cart.push(item);
        updateCart();
        clearForm();
    } else {
        alert('Mohon isi semua field dengan benar!');
    }
}

function addQuickItem(nama, harga) {
    const item = {
        id: ++itemCounter,
        nama: nama,
        harga: harga,
        jumlah: 1,
        subtotal: harga
    };
    
    cart.push(item);
    updateCart();
}

function clearForm() {
    document.getElementById('namaBarang').value = '';
    document.getElementById('hargaBarang').value = '';
    document.getElementById('jumlahBarang').value = '1';
}

function updateCart() {
    const cartItems = document.getElementById('cartItems');
    const itemCount = document.getElementById('itemCount');
    const checkoutBtn = document.getElementById('checkoutBtn');
    
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-basket"></i>
                <p>Keranjang masih kosong</p>
            </div>
        `;
        itemCount.textContent = '0 item';
        checkoutBtn.disabled = true;
    } else {
        cartItems.innerHTML = '';
        cart.forEach(item => {
            const itemDiv = document.createElement('div');
            itemDiv.className = 'cart-item';
            itemDiv.innerHTML = `
                <div class="item-info">
                    <p><strong>${item.nama}</strong></p>
                    <p>Rp ${item.harga.toLocaleString('id-ID')} x ${item.jumlah} = Rp ${item.subtotal.toLocaleString('id-ID')}</p>
                </div>
                <div class="item-actions">
                    <button onclick="removeItem(${item.id})" class="btn-remove">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            cartItems.appendChild(itemDiv);
        });
        itemCount.textContent = `${cart.length} item${cart.length > 1 ? 's' : ''}`;
        checkoutBtn.disabled = false;
    }
    
    updateSummary();
}

function updateSummary() {
    const subtotal = cart.reduce((sum, item) => sum + item.subtotal, 0);
    const ppn = subtotal * 0.1;
    const total = subtotal + ppn;
    
    document.getElementById('subtotal').textContent = `Rp ${subtotal.toLocaleString('id-ID')}`;
    document.getElementById('ppn').textContent = `Rp ${ppn.toLocaleString('id-ID')}`;
    document.getElementById('totalHarga').textContent = `Rp ${total.toLocaleString('id-ID')}`;
}

function removeItem(id) {
    cart = cart.filter(item => item.id !== id);
    updateCart();
}

function clearCart() {
    if (confirm('Yakin ingin mengosongkan keranjang?')) {
        cart = [];
        updateCart();
    }
}

function proceedToPayment() {
    if (cart.length === 0) {
        alert('Keranjang masih kosong!');
        return;
    }
    
    const total = cart.reduce((sum, item) => sum + item.subtotal, 0) * 1.1;
    document.getElementById('paymentTotal').textContent = `Rp ${total.toLocaleString('id-ID')}`;
    
    // Update payment items
    const paymentItems = document.getElementById('paymentItems');
    paymentItems.innerHTML = '';
    cart.forEach(item => {
        paymentItems.innerHTML += `<p>${item.nama} (${item.jumlah} x Rp ${item.harga.toLocaleString('id-ID')}) = Rp ${item.subtotal.toLocaleString('id-ID')}</p>`;
    });
    
    document.getElementById('paymentModal').style.display = 'block';
}

function closePaymentModal() {
    document.getElementById('paymentModal').style.display = 'none';
}

function processPayment() {
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;
    const total = cart.reduce((sum, item) => sum + item.subtotal, 0) * 1.1;
    
    if (paymentMethod === 'cash') {
        const uangDibayar = parseFloat(document.getElementById('uangDibayar').value);
        
        if (!uangDibayar || uangDibayar < total) {
            alert('Uang yang dibayar kurang atau tidak valid!');
            return;
        }
        
        const kembalian = uangDibayar - total;
        document.getElementById('kembalian').textContent = `Rp ${kembalian.toLocaleString('id-ID')}`;
        document.getElementById('changeCalculation').style.display = 'block';
    } else {
        // QRIS payment
        alert('Pembayaran QRIS berhasil diproses!');
    }
    
    // Show receipt
    showReceipt();
}

function showReceipt() {
    const now = new Date();
    const subtotal = cart.reduce((sum, item) => sum + item.subtotal, 0);
    const ppn = subtotal * 0.1;
    const total = subtotal + ppn;
    
    document.getElementById('receiptDate').textContent = now.toLocaleDateString('id-ID');
    document.getElementById('receiptTime').textContent = now.toLocaleTimeString('id-ID');
    
    let receiptContent = `STRUK PEMBELIAN\n`;
    receiptContent += `Tanggal: ${now.toLocaleDateString('id-ID')}\n`;
    receiptContent += `Waktu: ${now.toLocaleTimeString('id-ID')}\n`;
    receiptContent += `================================\n\n`;
    
    cart.forEach(item => {
        receiptContent += `${item.nama}\n`;
        receiptContent += `  ${item.jumlah} x Rp ${item.harga.toLocaleString('id-ID')} = Rp ${item.subtotal.toLocaleString('id-ID')}\n`;
    });
    
    receiptContent += `================================\n`;
    receiptContent += `Subtotal: Rp ${subtotal.toLocaleString('id-ID')}\n`;
    receiptContent += `PPN (10%): Rp ${ppn.toLocaleString('id-ID')}\n`;
    receiptContent += `Total: Rp ${total.toLocaleString('id-ID')}\n`;
    receiptContent += `================================\n`;
    receiptContent += `Terima kasih atas kunjungan Anda!\n`;
    
    document.getElementById('receiptContent').textContent = receiptContent;
    document.getElementById('receiptModal').style.display = 'block';
    
    closePaymentModal();
}

function printReceipt() {
    const content = document.getElementById('receiptContent').textContent;
    const printWindow = window.open('', '_blank');
    printWindow.document.write('<pre>' + content + '</pre>');
    printWindow.document.close();
    printWindow.print();
}

function newTransaction() {
    cart = [];
    itemCounter = 0;
    updateCart();
    document.getElementById('receiptModal').style.display = 'none';
    document.getElementById('uangDibayar').value = '';
    document.getElementById('changeCalculation').style.display = 'none';
}

// Payment method switch
document.querySelectorAll('input[name="paymentMethod"]').forEach(radio => {
    radio.addEventListener('change', function() {
        const cashPayment = document.getElementById('cashPayment');
        const qrisPayment = document.getElementById('qrisPayment');
        
        if (this.value === 'cash') {
            cashPayment.style.display = 'block';
            qrisPayment.style.display = 'none';
        } else {
            cashPayment.style.display = 'none';
            qrisPayment.style.display = 'block';
        }
    });
});

// Close modals when clicking outside
window.onclick = function(event) {
    const paymentModal = document.getElementById('paymentModal');
    const receiptModal = document.getElementById('receiptModal');
    
    if (event.target === paymentModal) {
        paymentModal.style.display = 'none';
    }
    if (event.target === receiptModal) {
        receiptModal.style.display = 'none';
    }
}
