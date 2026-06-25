import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
export declare class UsersService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private hasEducationData;
    private educationData;
    private auditDetails;
    private normalizeValue;
    private changedAuditDetails;
    private isEducationOnlyUpdate;
    create(dto: CreateUserDto): Promise<{
        userInfo: {
            age: number | null;
            dob: Date | null;
            nationality: string | null;
            bloodGroup: string | null;
            address: string | null;
            maritalStatus: string | null;
            hobby: string | null;
            id: number;
            userId: number;
        } | null;
        educations: {
            degree: string | null;
            passingYear: string | null;
            institute: string | null;
            result: string | null;
            id: number;
            userId: number;
        }[];
    } & {
        name: string;
        phone: string | null;
        id: number;
        createdAt: Date;
        updatedAt: Date;
    }>;
    findAll(): Promise<({
        userInfo: {
            age: number | null;
            dob: Date | null;
            nationality: string | null;
            bloodGroup: string | null;
            address: string | null;
            maritalStatus: string | null;
            hobby: string | null;
            id: number;
            userId: number;
        } | null;
        educations: {
            degree: string | null;
            passingYear: string | null;
            institute: string | null;
            result: string | null;
            id: number;
            userId: number;
        }[];
        auditLogs: {
            id: number;
            createdAt: Date;
            userId: number;
            userName: string;
            action: string;
            details: string | null;
        }[];
    } & {
        name: string;
        phone: string | null;
        id: number;
        createdAt: Date;
        updatedAt: Date;
    })[]>;
    findOne(id: number): Promise<({
        userInfo: {
            age: number | null;
            dob: Date | null;
            nationality: string | null;
            bloodGroup: string | null;
            address: string | null;
            maritalStatus: string | null;
            hobby: string | null;
            id: number;
            userId: number;
        } | null;
        educations: {
            degree: string | null;
            passingYear: string | null;
            institute: string | null;
            result: string | null;
            id: number;
            userId: number;
        }[];
        auditLogs: {
            id: number;
            createdAt: Date;
            userId: number;
            userName: string;
            action: string;
            details: string | null;
        }[];
    } & {
        name: string;
        phone: string | null;
        id: number;
        createdAt: Date;
        updatedAt: Date;
    }) | null>;
    update(id: number, updateUserDto: UpdateUserDto): Promise<({
        userInfo: {
            age: number | null;
            dob: Date | null;
            nationality: string | null;
            bloodGroup: string | null;
            address: string | null;
            maritalStatus: string | null;
            hobby: string | null;
            id: number;
            userId: number;
        } | null;
        educations: {
            degree: string | null;
            passingYear: string | null;
            institute: string | null;
            result: string | null;
            id: number;
            userId: number;
        }[];
        auditLogs: {
            id: number;
            createdAt: Date;
            userId: number;
            userName: string;
            action: string;
            details: string | null;
        }[];
    } & {
        name: string;
        phone: string | null;
        id: number;
        createdAt: Date;
        updatedAt: Date;
    }) | null>;
    remove(id: number): Promise<{
        deleted: boolean;
    }>;
    private createAudit;
}
