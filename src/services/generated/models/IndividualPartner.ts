/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { Member } from './Member';
export type IndividualPartner = {
    loginCode: string;
    cardCode?: string | null;
    fullName: string;
    position?: string | null;
    phone?: string | null;
    email: string;
    unit?: string | null;
    industry?: string | null;
    field?: string | null;
    createdDate?: string | null;
    isInternational?: boolean | null;
    isOperating?: boolean;
    password?: string | null;
    member?: Member;
};

