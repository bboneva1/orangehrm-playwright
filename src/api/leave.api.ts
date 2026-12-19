import { APIRequestContext } from '@playwright/test';

const LEAVE_TYPES = '/web/index.php/api/v2/leave/leave-types';

export class LeaveApi {
  private readonly request: APIRequestContext;

  constructor(request: APIRequestContext) {
    this.request = request;
  }

  async createLeaveType(name: string): Promise<number> {
    const response = await this.request.post(LEAVE_TYPES, {
      data: { name, situational: false },
    });
    if (!response.ok()) {
      throw new Error(
        `Creating new Leave type failed: ${response.status()} ${await response.text()}`
      );
    }
    const responseBody = (await response.json()) as { data: { id: number } };
    return responseBody.data.id;
  }
}
