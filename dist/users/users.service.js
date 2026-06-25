"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let UsersService = class UsersService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    hasEducationData(dto) {
        return Boolean(dto.degree || dto.passingYear || dto.institute || dto.result);
    }
    educationData(dto) {
        return {
            degree: dto.degree,
            passingYear: dto.passingYear,
            institute: dto.institute,
            result: dto.result,
        };
    }
    auditDetails(dto) {
        return Object.fromEntries(Object.entries(dto).filter(([, value]) => value !== undefined));
    }
    normalizeValue(value) {
        if (value instanceof Date) {
            return value.toISOString().split('T')[0];
        }
        if (typeof value === 'number') {
            return value.toString();
        }
        return value ?? '';
    }
    changedAuditDetails(existing, dto) {
        if (!existing)
            return this.auditDetails(dto);
        const currentValues = {
            name: existing.name,
            phone: existing.phone,
            age: existing.userInfo?.age,
            dob: existing.userInfo?.dob,
            nationality: existing.userInfo?.nationality,
            bloodGroup: existing.userInfo?.bloodGroup,
            address: existing.userInfo?.address,
            maritalStatus: existing.userInfo?.maritalStatus,
            hobby: existing.userInfo?.hobby,
            degree: existing.educations?.[0]?.degree,
            passingYear: existing.educations?.[0]?.passingYear,
            institute: existing.educations?.[0]?.institute,
            result: existing.educations?.[0]?.result,
        };
        const changes = {};
        Object.entries(dto).forEach(([field, value]) => {
            if (value === undefined)
                return;
            const oldValue = currentValues[field];
            if (this.normalizeValue(oldValue) !==
                this.normalizeValue(value)) {
                changes[field] =
                    `${oldValue ?? ''} -> ${value ?? ''}`;
            }
        });
        return changes;
    }
    isEducationOnlyUpdate(details) {
        const educationFields = ['degree', 'passingYear', 'institute', 'result'];
        const changedFields = Object.keys(details);
        return (changedFields.length > 0 &&
            changedFields.every((field) => educationFields.includes(field)));
    }
    async create(dto) {
        const user = await this.prisma.user.create({
            data: {
                name: dto.name,
                phone: dto.phone,
                userInfo: {
                    create: {
                        age: dto.age,
                        dob: dto.dob ? new Date(dto.dob) : undefined,
                        nationality: dto.nationality,
                        bloodGroup: dto.bloodGroup,
                        address: dto.address,
                        maritalStatus: dto.maritalStatus,
                        hobby: dto.hobby,
                    },
                },
                ...(this.hasEducationData(dto) && {
                    educations: {
                        create: {
                            ...this.educationData(dto),
                        },
                    },
                }),
            },
            include: {
                userInfo: true,
                educations: true,
            },
        });
        await this.createAudit(user.id, user.name, 'create', 'User created');
        return user;
    }
    async findAll() {
        return this.prisma.user.findMany({
            orderBy: { id: 'desc' },
            include: { userInfo: true, educations: true, auditLogs: true },
        });
    }
    async findOne(id) {
        return this.prisma.user.findUnique({
            where: { id },
            include: { userInfo: true, educations: true, auditLogs: true },
        });
    }
    async update(id, updateUserDto) {
        const existing = await this.findOne(id);
        const updated = await this.prisma.$transaction(async (prisma) => {
            await prisma.user.update({
                where: { id },
                data: {
                    name: updateUserDto.name,
                    phone: updateUserDto.phone,
                    userInfo: {
                        upsert: {
                            update: {
                                age: updateUserDto.age,
                                dob: updateUserDto.dob
                                    ? new Date(updateUserDto.dob)
                                    : undefined,
                                nationality: updateUserDto.nationality,
                                bloodGroup: updateUserDto.bloodGroup,
                                address: updateUserDto.address,
                                maritalStatus: updateUserDto.maritalStatus,
                                hobby: updateUserDto.hobby,
                            },
                            create: {
                                age: updateUserDto.age,
                                dob: updateUserDto.dob
                                    ? new Date(updateUserDto.dob)
                                    : undefined,
                                nationality: updateUserDto.nationality,
                                bloodGroup: updateUserDto.bloodGroup,
                                address: updateUserDto.address,
                                maritalStatus: updateUserDto.maritalStatus,
                                hobby: updateUserDto.hobby,
                            },
                        },
                    },
                },
                include: {
                    userInfo: true,
                    educations: true,
                    auditLogs: true,
                },
            });
            if (this.hasEducationData(updateUserDto)) {
                await prisma.education.deleteMany({ where: { userId: id } });
                await prisma.education.create({
                    data: {
                        ...this.educationData(updateUserDto),
                        userId: id,
                    },
                });
            }
            return prisma.user.findUnique({
                where: { id },
                include: {
                    userInfo: true,
                    educations: true,
                    auditLogs: true,
                },
            });
        });
        const auditDetails = this.changedAuditDetails(existing, updateUserDto);
        if (Object.keys(auditDetails).length > 0) {
            await this.createAudit(id, updated?.name || updateUserDto.name || 'Unknown user', this.isEducationOnlyUpdate(auditDetails)
                ? 'update education'
                : 'update', auditDetails);
        }
        return this.findOne(id);
    }
    async remove(id) {
        await this.prisma.user.delete({ where: { id } });
        return { deleted: true };
    }
    async createAudit(userId, userName, action, details) {
        try {
            let detailsStr = JSON.stringify(details);
            if (detailsStr.length > 190) {
                detailsStr = detailsStr.substring(0, 190);
            }
            await this.prisma.auditLog.create({
                data: {
                    userId,
                    userName,
                    action,
                    details: detailsStr,
                },
            });
        }
        catch (error) {
            console.error('AUDIT ERROR');
            console.error(error);
        }
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], UsersService);
//# sourceMappingURL=users.service.js.map