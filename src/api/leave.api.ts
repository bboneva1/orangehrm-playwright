import { APIRequestContext } from '@playwright/test';

const LEAVE_TYPES = '/web/index.php/api/v2/leave/leave-types';
const LEAVE_ENTITLEMENTS = '/web/index.php/api/v2/leave/leave-entitlements';
const LEAVE_PERIOD = '/web/index.php/api/v2/leave/leave-period';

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

  async deleteLeaveType(id: number): Promise<void> {
    const response = await this.request.delete(LEAVE_TYPES, { data: { ids: [id] } });
    if (!response.ok()) {
      throw new Error(
        `Deleting the Leave type failed: ${response.status()} ${await response.text()}`
      );
    }
  }

  async addEntitlement(
    empNumber: number,
    leaveTypeId: number,
    period: { startDate: string; endDate: string }
  ): Promise<number> {
    const response = await this.request.post(LEAVE_ENTITLEMENTS, {
      data: {
        empNumber,
        leaveTypeId,
        fromDate: period.startDate,
        toDate: period.endDate,
        entitlement: '5',
      },
    });
    if (!response.ok()) {
      throw new Error(
        `Adding a Leave entitlement failed: ${response.status()} ${await response.text()}`
      );
    }
    const responseBody = (await response.json()) as { data: { id: number } };
    return responseBody.data.id;
  }

  async currentLeavePeriod(): Promise<{ startDate: string; endDate: string }> {
    const response = await this.request.get(LEAVE_PERIOD);
    if (!response.ok()) {
      throw new Error(
        `Reading the current Leave period failed: ${response.status()} ${await response.text()}`
      );
    }
    const body = (await response.json()) as {
      meta: {
        leavePeriodDefined: boolean;
        currentLeavePeriod: { startDate: string; endDate: string };
      };
    };
    if (body.meta.leavePeriodDefined === true) {
      return body.meta.currentLeavePeriod;
    } else {
      const putResponse = await this.request.put(LEAVE_PERIOD, {
        data: { startMonth: 1, startDay: 1 },
      });
      if (!putResponse.ok()) {
        throw new Error(
          `Defining Leave period failed: ${putResponse.status()} ${await putResponse.text()}`
        );
      }
      const secondResponse = await this.request.get(LEAVE_PERIOD);
      if (!secondResponse.ok()) {
        throw new Error(
          `Reading the current Leave period failed: ${secondResponse.status()} ${await secondResponse.text()}`
        );
      }
      const secondBody = (await secondResponse.json()) as {
        meta: {
          leavePeriodDefined: boolean;
          currentLeavePeriod: { startDate: string; endDate: string };
        };
      };
      return secondBody.meta.currentLeavePeriod;
    }
  }
}
