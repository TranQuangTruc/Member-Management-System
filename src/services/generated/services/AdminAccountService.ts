/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class AdminAccountService {
    /**
     * @param formData
     * @returns any OK
     * @throws ApiError
     */
    public static postApiAdminAccount(
        formData?: {
            UserName?: string;
            Password?: string;
            FullName?: string;
            Phone?: string;
            RoleId?: number;
            IsActive?: boolean;
            LastAccess?: string;
            Avatar?: string;
            AvatarImage?: Blob;
        },
    ): CancelablePromise<any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/AdminAccount',
            formData: formData,
            mediaType: 'multipart/form-data',
        });
    }
    /**
     * @returns any OK
     * @throws ApiError
     */
    public static getApiAdminAccount(): CancelablePromise<any> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/AdminAccount',
        });
    }
}
