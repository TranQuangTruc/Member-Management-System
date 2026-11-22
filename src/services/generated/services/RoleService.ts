/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { Role } from '../models/Role';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class RoleService {
    /**
     * @returns any OK
     * @throws ApiError
     */
    public static getApiRole(): CancelablePromise<any> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/Role',
        });
    }
    /**
     * @param requestBody
     * @returns any OK
     * @throws ApiError
     */
    public static postApiRole(
        requestBody?: Role,
    ): CancelablePromise<any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/Role',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @param roleId
     * @returns any OK
     * @throws ApiError
     */
    public static deleteApiRole(
        roleId?: number,
    ): CancelablePromise<any> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/api/Role',
            query: {
                'roleId': roleId,
            },
        });
    }
}
