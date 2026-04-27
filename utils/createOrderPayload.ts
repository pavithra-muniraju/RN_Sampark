
type OrderLineItem = {
    partNumber: string;
    quantity: number;
    mrp: number;
};

type BuildOrderPayloadParams = {
    customerCode: string;        // Account Number
    orderNumber: string | number;         // Unique UI Order Id
    createByName: string;             // PDSECode
    organizationId: string;      // Primary Organization
    orderDate: string;           // DD/MM/YYYY 00:00:00
    eshopOrderId?: number;
    parentOrderId?: string;
    lineItems: OrderLineItem[];
    remark?: string;
};

export function createOrderPayload(params: BuildOrderPayloadParams) {
    const {
        customerCode,
        orderNumber,
        createByName,
        organizationId,
        orderDate,
        eshopOrderId,
        parentOrderId = "",
        remark,
        lineItems,
    } = params;

    return {
        body: {
            SiebelMessage: {
                IntObjectFormat: "Siebel Hierarchical",//hardcoded
                IntObjectName: "HMCL Order Entry Clone LW IO For HGPM",//hardcoded
                MessageType: "Integration Object",//hardcoded
                "ListOfHMCL Order Entry Clone LW IO For HGPM": {
                    "HHML Order Entry - Orders Job Card": {
                        "Account Number": customerCode,//External Customer ID/CustomerCode
                        "EshopOrderId": eshopOrderId, // blank for now
                        "brParentOrderId": parentOrderId,// blank for now
                        "Order Number": orderNumber,//Unique Id from UI - ensuring string if needed, though payload example showed number but type might be stricter. Keeping consistent with example.
                        "Back Office Order Number": "Sampark",//hardcode-Sampark
                        "Created By Name": createByName,//PDSECode//loginId //10375P20
                        "HHML Customer Type": "Local Taxes",//hardcode
                        "HHML Order Invoice Type": "Credit",//hardcode
                        "HHML Referral Name": "",//hardcode
                        "HHML Remarks": remark,//hardcode
                        "Order Date": orderDate,//CurrentDate
                        "Order Priority": "",//hardcode
                        "Order Type": "Parts Sale Order",//hardcode
                        "Primary Organization": organizationId,//Middleware to send it will come from Drutta //10375
                        "Source Inventory Id": "",
                        "Source Inventory Location": "",
                        "Status": "Pending",
                        "ListOfOrder Entry - Line Items - Lightweight Clone": {
                            "Order Entry - Line Items - Lightweight Clone": lineItems.map((item, index) => ({
                                "HHML Req Qty": item.quantity.toFixed(4),
                                "Line Number": index + 1,//Hardcoded
                                "Parent Order Item Id": "",
                                "Part Number": item.partNumber,
                                "Quantity Requested": item.quantity.toFixed(4),
                                "Status": "Pending",//Hardcoded
                                "HHML MRP": String(item.mrp)
                            }))
                        }
                    }
                }
            }
        }
    };
}
