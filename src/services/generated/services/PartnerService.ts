/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class PartnerService {
    /**
     * @param pageNumber
     * @param pageSize
     * @param isEnterprise
     * @param isInternational
     * @param searchText
     * @returns any OK
     * @throws ApiError
     */
    public static getApiPartnerPartners(
        pageNumber: number,
        pageSize: number,
        isEnterprise: number,
        isInternational: number,
        searchText?: string,
    ): CancelablePromise<any> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/Partner/partners/{pageNumber}/{pageSize}/{isEnterprise}/{isInternational}',
            path: {
                'pageNumber': pageNumber,
                'pageSize': pageSize,
                'isEnterprise': isEnterprise,
                'isInternational': isInternational,
            },
            query: {
                'searchText': searchText,
            },
        });
    }
    /**
     * @param isEnterprise
     * @param isInternational
     * @param searchText
     * @returns any OK
     * @throws ApiError
     */
    public static getApiPartnerPartnersCount(
        isEnterprise: number,
        isInternational: number,
        searchText?: string,
    ): CancelablePromise<any> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/Partner/partners/count/{isEnterprise}/{isInternational}',
            path: {
                'isEnterprise': isEnterprise,
                'isInternational': isInternational,
            },
            query: {
                'searchText': searchText,
            },
        });
    }
}
