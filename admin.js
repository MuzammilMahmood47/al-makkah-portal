/**
 * Admin Panel Controller - Al-Makkah Photo State & Composing Center
 * Connects the Admin dashboard UI to the Express REST APIs for status management and metrics computation.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Selectors
  const tableBody = document.getElementById('admin-orders-table-body');
  const refreshBtn = document.getElementById('btn-refresh-orders');
  
  // Metrics Selectors
  const countActiveEl = document.getElementById('count-active');
  const countPrintsEl = document.getElementById('count-prints');
  const countReadyEl = document.getElementById('count-ready');
  const revenueTotalEl = document.getElementById('revenue-total');
  
  // Modal Selectors
  const modal = document.getElementById('status-modal');
  const closeModalBtn = document.getElementById('modal-close');
  const modalReceiptInput = document.getElementById('modal-receipt-id');
  const modalStatusSelect = document.getElementById('modal-status-select');
  const modalDetailsInput = document.getElementById('modal-details-input');
  const modalPriceInput = document.getElementById('modal-price-input');
  const modalSubmitBtn = document.getElementById('modal-submit-btn');

  let currentSelectedOrderId = null;

  // Initialize
  fetchOrders();

  refreshBtn.addEventListener('click', fetchOrders);
  closeModalBtn.addEventListener('click', () => modal.classList.remove('open'));

  // 1. Fetch Orders from Express API
  function fetchOrders() {
    tableBody.innerHTML = `<tr><td colspan="9" style="text-align:center; padding: 40px;"><i class="fa-solid fa-spinner fa-spin" style="font-size:24px; color:hsl(var(--primary));"></i> Loading incoming queue...</td></tr>`;

    fetch('/api/orders')
      .then(res => {
        if (!res.ok) throw new Error('API server unreachable');
        return res.json();
      })
      .then(orders => {
        renderTable(orders);
        computeMetrics(orders);
      })
      .catch(err => {
        console.error(err);
        tableBody.innerHTML = `<tr><td colspan="9" style="text-align:center; padding: 40px; color:#ef4444;"><i class="fa-solid fa-triangle-exclamation"></i> Error loading queue. Ensure local server.js is running.</td></tr>`;
      });
  }

  // 2. Compute Dashboard Metrics
  function computeMetrics(orders) {
    let activeComposing = 0;
    let pendingPrints = 0;
    let readyForPickup = 0;
    let totalRevenue = 0;

    orders.forEach(order => {
      // Calculate revenue
      totalRevenue += order.price;

      // Count Active Queue (Received or Composing status)
      if (order.status === 'received' || order.status === 'composing') {
        activeComposing++;
      }

      // Count Pending Prints (Photocopy category and not ready yet)
      if (order.type === 'Photocopy & Printing' && order.status !== 'ready') {
        pendingPrints++;
      }

      // Count Ready items
      if (order.status === 'ready') {
        readyForPickup++;
      }
    });

    // Update UI elements
    countActiveEl.textContent = activeComposing;
    countPrintsEl.textContent = pendingPrints;
    countReadyEl.textContent = readyForPickup;
    
    // Format PKR Currency
    revenueTotalEl.textContent = `Rs. ${totalRevenue.toLocaleString()}`;
  }

  // 3. Render Table rows dynamically
  function renderTable(orders) {
    tableBody.innerHTML = '';
    
    if (orders.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="9" style="text-align:center; padding: 40px; color:hsl(var(--text-muted));">No active client orders found in queue.</td></tr>`;
      return;
    }

    // Sort orders by ID descending (newest first)
    orders.sort((a, b) => b.id.localeCompare(a.id));

    orders.forEach(order => {
      const row = document.createElement('tr');
      
      // Status badge configuration
      let badgeClass = 'badge-received';
      let statusText = 'Received';
      if (order.status === 'composing') {
        badgeClass = 'badge-composing';
        statusText = 'Composing';
      } else if (order.status === 'waiting') {
        badgeClass = 'badge-waiting';
        statusText = 'Waiting';
      } else if (order.status === 'ready') {
        badgeClass = 'badge-ready';
        statusText = 'Ready';
      }

      // Attachment column render
      let attachmentHtml = '<span style="font-size:12px; color:hsl(var(--text-muted)); font-style:italic;">No files</span>';
      if (order.files && order.files.length > 0) {
        // Just extract the filename for cleaner display
        const firstFile = order.files[0];
        const filename = firstFile.substring(firstFile.lastIndexOf('/') + 1);
        attachmentHtml = `
          <a href="${firstFile}" class="file-attachment" target="_blank" download>
            <i class="fa-solid fa-file-arrow-down"></i> ${filename.substring(13, 28) || 'Document'}...
          </a>
        `;
      }

      row.innerHTML = `
        <td style="font-weight:700; color:white;">${order.id}</td>
        <td style="font-size:12.5px;">${order.date}</td>
        <td style="font-weight:600; color:hsl(var(--text-main));">${order.name}</td>
        <td><span class="product-tag">${order.type}</span></td>
        <td style="max-width:240px; font-size:13px; line-height:1.4;">
          <strong>${order.title}</strong>
          <div style="font-size:11px; color:hsl(var(--text-muted)); margin-top:4px;">${order.details}</div>
        </td>
        <td>${attachmentHtml}</td>
        <td style="font-weight:700; color:hsl(var(--primary));">Rs. ${order.price}</td>
        <td>
          <span class="status-badge ${badgeClass}">${statusText}</span>
        </td>
        <td>
          <button class="btn btn-secondary" onclick="openStatusModal('${order.id}', '${order.status}', '${order.details.replace(/'/g, "\\'")}', ${order.price})" style="padding: 6px 12px; font-size:12px; border-radius:8px;">
            <i class="fa-solid fa-pencil"></i> Manage
          </button>
        </td>
      `;

      tableBody.appendChild(row);
    });
  }

  // 4. Open Edit Status Modal Helper (Exposed globally for onclick)
  window.openStatusModal = function(id, status, details, price) {
    currentSelectedOrderId = id;
    modalReceiptInput.value = id;
    modalStatusSelect.value = status;
    modalDetailsInput.value = details;
    modalPriceInput.value = price;
    modal.classList.add('open');
  };

  // 5. Submit Status Update API Call
  modalSubmitBtn.addEventListener('click', () => {
    if (!currentSelectedOrderId) return;

    modalSubmitBtn.disabled = true;
    modalSubmitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Updating...`;

    const status = modalStatusSelect.value;
    const details = modalDetailsInput.value;
    const price = parseInt(modalPriceInput.value) || 0;

    fetch(`/api/orders/${currentSelectedOrderId}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ status, details, price })
    })
      .then(res => {
        if (!res.ok) throw new Error('Failed to update status');
        return res.json();
      })
      .then(updatedOrder => {
        modal.classList.remove('open');
        fetchOrders(); // Reload table
        alert(`Order ${updatedOrder.id} status successfully updated to: ${status.toUpperCase()}`);
      })
      .catch(err => {
        console.error(err);
        alert('Error updating order. Check console or server connection.');
      })
      .finally(() => {
        modalSubmitBtn.disabled = false;
        modalSubmitBtn.innerHTML = `<i class="fa-solid fa-floppy-disk"></i> Save Status Settings`;
      });
  });
});
