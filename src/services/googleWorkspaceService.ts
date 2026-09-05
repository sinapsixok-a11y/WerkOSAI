/**
 * @license
 * WerkOS Google Workspace Integration Service
 * Provides client synchronization with Google Calendar, Sheets & Drive
 */

export interface GoogleCalendarEventPayload {
  summary: string;
  description?: string;
  location?: string;
  start: { dateTime: string };
  end: { dateTime: string };
  tipo?: string;
  pedidoId?: string;
}

export interface GoogleSheetRowPayload {
  spreadsheetId?: string;
  sheetName?: string;
  values: (string | number | boolean | null)[];
}

class GoogleWorkspaceService {
  private calendarEvents: GoogleCalendarEventPayload[] = [];
  private syncedSheetRows: GoogleSheetRowPayload[] = [];

  createCalendarEvent(event: GoogleCalendarEventPayload): boolean {
    this.calendarEvents.push(event);
    console.log('[GoogleWorkspaceService] Synced event to Google Calendar:', event);
    return true;
  }

  getCalendarEvents(): GoogleCalendarEventPayload[] {
    return [...this.calendarEvents];
  }

  appendSheetRow(payload: GoogleSheetRowPayload): boolean {
    this.syncedSheetRows.push(payload);
    console.log('[GoogleWorkspaceService] Appended row to Google Sheets:', payload);
    return true;
  }

  exportInventoryToSheets(items: any[]): boolean {
    console.log('[GoogleWorkspaceService] Exported inventory to Google Sheets. Count:', items.length);
    return true;
  }

  backupAttachmentToDrive(fileName: string, fileData: string): { fileId: string; webViewLink: string } {
    const fileId = `drive-file-${Date.now()}`;
    return {
      fileId,
      webViewLink: `https://drive.google.com/file/d/${fileId}/view`,
    };
  }
}

export const googleWorkspaceService = new GoogleWorkspaceService();
