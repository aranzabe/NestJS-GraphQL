import { InputType, Field, Int } from '@nestjs/graphql';
import { IsEmail, IsInt, IsString, Min } from "class-validator";

@InputType()
export class CreateUserInput {

    @Field()
    @IsString()
    name: string;

    @Field()
    @IsString()
    pass: string;

    @Field()
    @IsEmail()
    email: string;

    @Field(() => Int)
    @IsInt()
    @Min(0)
    age: number;
}
