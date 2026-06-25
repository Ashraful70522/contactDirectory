import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    create(createUserDto: CreateUserDto): Promise<{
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
    findOne(id: string): Promise<({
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
    update(id: string, updateUserDto: UpdateUserDto): Promise<({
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
    remove(id: string): Promise<{
        deleted: boolean;
    }>;
}
