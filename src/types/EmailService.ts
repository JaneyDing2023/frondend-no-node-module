export interface EmailAddress {
    email: string;
    displayName: string;
}

export interface EmailAttachment {
    fileName: string;
    type: string;
    file: string;
}

export interface EmailServiceRequest {
    from: EmailAddress;
    to: EmailAddress[];
    cc?: EmailAddress[];
    bcc?: EmailAddress[];
    subject?: string;
    plainTextContent?: string;
    htmlContent?: string;
    attachments?: EmailAttachment[];
}

export interface EmailReceiptForm {
    emails: string;
}
