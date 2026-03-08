import { 
  Document, 
  Page, 
  Text, 
  View, 
  StyleSheet, 
  Image, 
  Font 
} from "@react-pdf/renderer";
import { Invoice, BusinessSettings } from "@/types";
import { formatCurrency, formatDate } from "@/utils";

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    color: "#333",
    fontFamily: "Helvetica",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 40,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    paddingBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#7c3aed",
  },
  businessDetails: {
    textAlign: "right",
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "bold",
    marginBottom: 8,
    color: "#666",
    textTransform: "uppercase",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  table: {
    marginTop: 10,
    marginBottom: 20,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f9fafb",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    padding: 8,
    fontWeight: "bold",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    padding: 8,
  },
  totalSection: {
    marginTop: 20,
    paddingTop: 10,
    borderTopWidth: 2,
    borderTopColor: "#7c3aed",
    alignItems: "flex-end",
  },
  totalRow: {
    flexDirection: "row",
    marginBottom: 5,
  },
  totalLabel: {
    width: 100,
    textAlign: "right",
    marginRight: 10,
  },
  totalValue: {
    width: 100,
    textAlign: "right",
    fontWeight: "bold",
    fontSize: 14,
  },
  paymentSection: {
    marginTop: 40,
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "#eee",
    paddingTop: 20,
  },
  qrContainer: {
    width: 100,
    height: 100,
    marginRight: 20,
  },
  paymentDetails: {
    flex: 1,
  },
  footer: {
    position: "absolute",
    bottom: 40,
    left: 40,
    right: 40,
    textAlign: "center",
    color: "#999",
    fontSize: 8,
    borderTopWidth: 1,
    borderTopColor: "#eee",
    paddingTop: 10,
  }
});

interface InvoicePDFProps {
  invoice: Invoice;
  business: BusinessSettings;
  qrCode?: string;
}

export const InvoicePDF = ({ invoice, business, qrCode }: InvoicePDFProps) => (
  <Document>
    <Page size="A4" style={styles.page}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>INVOICE</Text>
          <Text style={{ marginTop: 5, fontSize: 12, fontWeight: "bold" }}>{invoice.invoice_number}</Text>
          <Text style={{ marginTop: 5, color: "#666" }}>Date: {formatDate(invoice.created_at)}</Text>
        </View>
        <View style={styles.businessDetails}>
          <Text style={{ fontWeight: "bold", fontSize: 14 }}>{business.business_name}</Text>
          <Text>{business.email}</Text>
          <Text>{business.phone}</Text>
          <Text style={{ marginTop: 5, color: "#666", width: 200 }}>{business.address}</Text>
        </View>
      </View>

      <View style={styles.row}>
        {/* Bill To */}
        <View style={{ flex: 1 }}>
          <Text style={styles.sectionTitle}>Bill To:</Text>
          <Text style={{ fontWeight: "bold", fontSize: 12 }}>{invoice.client?.name}</Text>
          <Text>{invoice.client?.company}</Text>
          <Text>{invoice.client?.email}</Text>
          <Text style={{ marginTop: 5, color: "#666", width: 200 }}>{invoice.client?.address}</Text>
        </View>
        
        {/* Invoice Info */}
        <View style={{ width: 150, textAlign: "right" }}>
          <Text style={styles.sectionTitle}>Status:</Text>
          <Text style={{ 
            color: invoice.status === 'paid' ? '#10b981' : '#f59e0b',
            fontWeight: 'bold',
            fontSize: 12,
            textTransform: 'uppercase'
          }}>{invoice.status}</Text>
          <Text style={{ marginTop: 10, fontWeight: 'bold' }}>Due Date:</Text>
          <Text>{formatDate(invoice.due_date)}</Text>
        </View>
      </View>

      {/* Items Table */}
      <View style={styles.table}>
        <View style={styles.tableHeader}>
          <Text style={{ flex: 3 }}>Description</Text>
          <Text style={{ flex: 1, textAlign: "right" }}>Amount</Text>
        </View>
        <View style={styles.tableRow}>
          <Text style={{ flex: 3 }}>{invoice.description}</Text>
          <Text style={{ flex: 1, textAlign: "right" }}>{formatCurrency(invoice.amount)}</Text>
        </View>
      </View>

      {/* Totals */}
      <View style={styles.totalSection}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Subtotal:</Text>
          <Text style={{ width: 100, textAlign: "right" }}>{formatCurrency(invoice.amount)}</Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Tax ({invoice.tax_rate}%):</Text>
          <Text style={{ width: 100, textAlign: "right" }}>{formatCurrency(invoice.tax_amount)}</Text>
        </View>
        <View style={[styles.totalRow, { marginTop: 10 }]}>
          <Text style={[styles.totalLabel, { fontWeight: "bold", fontSize: 14 }]}>Total:</Text>
          <Text style={styles.totalValue}>{formatCurrency(invoice.total_amount)}</Text>
        </View>
      </View>

      {/* Payment Info */}
      <View style={styles.paymentSection}>
        {qrCode && (
          <View style={styles.qrContainer}>
            <Image src={qrCode} />
            <Text style={{ fontSize: 6, textAlign: "center", marginTop: 2 }}>Scan to Pay via UPI</Text>
          </View>
        )}
        <View style={styles.paymentDetails}>
          <Text style={styles.sectionTitle}>Payment Details</Text>
          <Text style={{ marginBottom: 2 }}><Text style={{ fontWeight: 'bold' }}>UPI ID:</Text> {business.upi_id}</Text>
          {business.bank_details && (
            <Text style={{ color: "#666", lineHeight: 1.4 }}>{business.bank_details}</Text>
          )}
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text>Thank you for your business! Please pay by the due date.</Text>
      </View>
    </Page>
  </Document>
);
