import {
  users,
  categories,
  instructors,
  courses,
  courseSections,
  courseLectures,
  cartItems,
  purchases,
  userProgress,
  type User,
  type UpsertUser,
  type Category,
  type InsertCategory,
  type Instructor,
  type InsertInstructor,
  type Course,
  type InsertCourse,
  type CourseSection,
  type InsertCourseSection,
  type CourseLecture,
  type InsertCourseLecture,
  type CartItem,
  type InsertCartItem,
  type Purchase,
  type InsertPurchase,
  type UserProgress,
  type InsertUserProgress,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, like, inArray } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateStripeCustomerId(userId: string, customerId: string): Promise<User>;

  // Category operations
  getCategories(): Promise<Category[]>;
  createCategory(category: InsertCategory): Promise<Category>;

  // Instructor operations
  getInstructors(): Promise<Instructor[]>;
  getInstructor(id: string): Promise<Instructor | undefined>;
  createInstructor(instructor: InsertInstructor): Promise<Instructor>;

  // Course operations
  getCourses(options?: {
    categoryId?: string;
    featured?: boolean;
    search?: string;
    limit?: number;
  }): Promise<(Course & { category: Category | null; instructor: Instructor | null })[]>;
  getCourse(id: string): Promise<(Course & { 
    category: Category | null; 
    instructor: Instructor | null;
    sections: (CourseSection & { lectures: CourseLecture[] })[];
  }) | undefined>;
  createCourse(course: InsertCourse): Promise<Course>;
  updateCourse(id: string, course: Partial<InsertCourse>): Promise<Course>;

  // Course content operations
  getCourseSections(courseId: string): Promise<(CourseSection & { lectures: CourseLecture[] })[]>;
  createCourseSection(section: InsertCourseSection): Promise<CourseSection>;
  createCourseLecture(lecture: InsertCourseLecture): Promise<CourseLecture>;

  // Cart operations
  getCartItems(userId: string): Promise<(CartItem & { course: Course & { instructor: Instructor | null } })[]>;
  addToCart(userId: string, courseId: string): Promise<CartItem>;
  removeFromCart(userId: string, courseId: string): Promise<void>;
  clearCart(userId: string): Promise<void>;

  // Purchase operations
  createPurchase(purchase: InsertPurchase): Promise<Purchase>;
  getUserPurchases(userId: string): Promise<(Purchase & { course: Course & { instructor: Instructor | null } })[]>;
  hasUserPurchasedCourse(userId: string, courseId: string): Promise<boolean>;

  // Progress tracking
  getUserProgress(userId: string, courseId: string): Promise<UserProgress[]>;
  updateProgress(userId: string, lectureId: string, completed: boolean): Promise<UserProgress>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateStripeCustomerId(userId: string, customerId: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ stripeCustomerId: customerId, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  // Category operations
  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories).orderBy(categories.name);
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const [newCategory] = await db.insert(categories).values(category).returning();
    return newCategory;
  }

  // Instructor operations
  async getInstructors(): Promise<Instructor[]> {
    return await db.select().from(instructors).orderBy(desc(instructors.rating));
  }

  async getInstructor(id: string): Promise<Instructor | undefined> {
    const [instructor] = await db.select().from(instructors).where(eq(instructors.id, id));
    return instructor;
  }

  async createInstructor(instructor: InsertInstructor): Promise<Instructor> {
    const [newInstructor] = await db.insert(instructors).values(instructor).returning();
    return newInstructor;
  }

  // Course operations
  async getCourses(options: {
    categoryId?: string;
    featured?: boolean;
    search?: string;
    limit?: number;
  } = {}): Promise<(Course & { category: Category | null; instructor: Instructor | null })[]> {
    let query = db
      .select({
        id: courses.id,
        title: courses.title,
        description: courses.description,
        shortDescription: courses.shortDescription,
        price: courses.price,
        originalPrice: courses.originalPrice,
        categoryId: courses.categoryId,
        instructorId: courses.instructorId,
        imageUrl: courses.imageUrl,
        level: courses.level,
        duration: courses.duration,
        totalLectures: courses.totalLectures,
        rating: courses.rating,
        totalRatings: courses.totalRatings,
        totalStudents: courses.totalStudents,
        isFeatured: courses.isFeatured,
        isBestseller: courses.isBestseller,
        isNew: courses.isNew,
        createdAt: courses.createdAt,
        updatedAt: courses.updatedAt,
        category: categories,
        instructor: instructors,
      })
      .from(courses)
      .leftJoin(categories, eq(courses.categoryId, categories.id))
      .leftJoin(instructors, eq(courses.instructorId, instructors.id));

    const conditions = [];

    if (options.categoryId) {
      conditions.push(eq(courses.categoryId, options.categoryId));
    }

    if (options.featured) {
      conditions.push(eq(courses.isFeatured, true));
    }

    if (options.search) {
      conditions.push(
        or(
          like(courses.title, `%${options.search}%`),
          like(courses.description, `%${options.search}%`)
        )
      );
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    query = query.orderBy(desc(courses.createdAt));

    if (options.limit) {
      query = query.limit(options.limit);
    }

    return await query;
  }

  async getCourse(id: string): Promise<(Course & { 
    category: Category | null; 
    instructor: Instructor | null;
    sections: (CourseSection & { lectures: CourseLecture[] })[];
  }) | undefined> {
    const [course] = await db
      .select({
        id: courses.id,
        title: courses.title,
        description: courses.description,
        shortDescription: courses.shortDescription,
        price: courses.price,
        originalPrice: courses.originalPrice,
        categoryId: courses.categoryId,
        instructorId: courses.instructorId,
        imageUrl: courses.imageUrl,
        level: courses.level,
        duration: courses.duration,
        totalLectures: courses.totalLectures,
        rating: courses.rating,
        totalRatings: courses.totalRatings,
        totalStudents: courses.totalStudents,
        isFeatured: courses.isFeatured,
        isBestseller: courses.isBestseller,
        isNew: courses.isNew,
        createdAt: courses.createdAt,
        updatedAt: courses.updatedAt,
        category: categories,
        instructor: instructors,
      })
      .from(courses)
      .leftJoin(categories, eq(courses.categoryId, categories.id))
      .leftJoin(instructors, eq(courses.instructorId, instructors.id))
      .where(eq(courses.id, id));

    if (!course) return undefined;

    const sections = await this.getCourseSections(id);

    return {
      ...course,
      sections,
    };
  }

  async createCourse(course: InsertCourse): Promise<Course> {
    const [newCourse] = await db.insert(courses).values(course).returning();
    return newCourse;
  }

  async updateCourse(id: string, course: Partial<InsertCourse>): Promise<Course> {
    const [updatedCourse] = await db
      .update(courses)
      .set({ ...course, updatedAt: new Date() })
      .where(eq(courses.id, id))
      .returning();
    return updatedCourse;
  }

  // Course content operations
  async getCourseSections(courseId: string): Promise<(CourseSection & { lectures: CourseLecture[] })[]> {
    const sectionsResult = await db
      .select()
      .from(courseSections)
      .where(eq(courseSections.courseId, courseId))
      .orderBy(courseSections.order);

    const sectionsWithLectures = await Promise.all(
      sectionsResult.map(async (section) => {
        const lectures = await db
          .select()
          .from(courseLectures)
          .where(eq(courseLectures.sectionId, section.id))
          .orderBy(courseLectures.order);

        return {
          ...section,
          lectures,
        };
      })
    );

    return sectionsWithLectures;
  }

  async createCourseSection(section: InsertCourseSection): Promise<CourseSection> {
    const [newSection] = await db.insert(courseSections).values(section).returning();
    return newSection;
  }

  async createCourseLecture(lecture: InsertCourseLecture): Promise<CourseLecture> {
    const [newLecture] = await db.insert(courseLectures).values(lecture).returning();
    return newLecture;
  }

  // Cart operations
  async getCartItems(userId: string): Promise<(CartItem & { course: Course & { instructor: Instructor | null } })[]> {
    return await db
      .select({
        id: cartItems.id,
        userId: cartItems.userId,
        courseId: cartItems.courseId,
        createdAt: cartItems.createdAt,
        course: {
          id: courses.id,
          title: courses.title,
          description: courses.description,
          shortDescription: courses.shortDescription,
          price: courses.price,
          originalPrice: courses.originalPrice,
          categoryId: courses.categoryId,
          instructorId: courses.instructorId,
          imageUrl: courses.imageUrl,
          level: courses.level,
          duration: courses.duration,
          totalLectures: courses.totalLectures,
          rating: courses.rating,
          totalRatings: courses.totalRatings,
          totalStudents: courses.totalStudents,
          isFeatured: courses.isFeatured,
          isBestseller: courses.isBestseller,
          isNew: courses.isNew,
          createdAt: courses.createdAt,
          updatedAt: courses.updatedAt,
          instructor: instructors,
        },
      })
      .from(cartItems)
      .innerJoin(courses, eq(cartItems.courseId, courses.id))
      .leftJoin(instructors, eq(courses.instructorId, instructors.id))
      .where(eq(cartItems.userId, userId));
  }

  async addToCart(userId: string, courseId: string): Promise<CartItem> {
    const [newCartItem] = await db
      .insert(cartItems)
      .values({ userId, courseId })
      .returning();
    return newCartItem;
  }

  async removeFromCart(userId: string, courseId: string): Promise<void> {
    await db
      .delete(cartItems)
      .where(and(eq(cartItems.userId, userId), eq(cartItems.courseId, courseId)));
  }

  async clearCart(userId: string): Promise<void> {
    await db.delete(cartItems).where(eq(cartItems.userId, userId));
  }

  // Purchase operations
  async createPurchase(purchase: InsertPurchase): Promise<Purchase> {
    const [newPurchase] = await db.insert(purchases).values(purchase).returning();
    return newPurchase;
  }

  async getUserPurchases(userId: string): Promise<(Purchase & { course: Course & { instructor: Instructor | null } })[]> {
    return await db
      .select({
        id: purchases.id,
        userId: purchases.userId,
        courseId: purchases.courseId,
        stripePaymentIntentId: purchases.stripePaymentIntentId,
        amount: purchases.amount,
        status: purchases.status,
        createdAt: purchases.createdAt,
        course: {
          id: courses.id,
          title: courses.title,
          description: courses.description,
          shortDescription: courses.shortDescription,
          price: courses.price,
          originalPrice: courses.originalPrice,
          categoryId: courses.categoryId,
          instructorId: courses.instructorId,
          imageUrl: courses.imageUrl,
          level: courses.level,
          duration: courses.duration,
          totalLectures: courses.totalLectures,
          rating: courses.rating,
          totalRatings: courses.totalRatings,
          totalStudents: courses.totalStudents,
          isFeatured: courses.isFeatured,
          isBestseller: courses.isBestseller,
          isNew: courses.isNew,
          createdAt: courses.createdAt,
          updatedAt: courses.updatedAt,
          instructor: instructors,
        },
      })
      .from(purchases)
      .innerJoin(courses, eq(purchases.courseId, courses.id))
      .leftJoin(instructors, eq(courses.instructorId, instructors.id))
      .where(eq(purchases.userId, userId))
      .orderBy(desc(purchases.createdAt));
  }

  async hasUserPurchasedCourse(userId: string, courseId: string): Promise<boolean> {
    const [purchase] = await db
      .select()
      .from(purchases)
      .where(and(eq(purchases.userId, userId), eq(purchases.courseId, courseId)));
    return !!purchase;
  }

  // Progress tracking
  async getUserProgress(userId: string, courseId: string): Promise<UserProgress[]> {
    return await db
      .select()
      .from(userProgress)
      .where(and(eq(userProgress.userId, userId), eq(userProgress.courseId, courseId)));
  }

  async updateProgress(userId: string, lectureId: string, completed: boolean): Promise<UserProgress> {
    const [progress] = await db
      .insert(userProgress)
      .values({
        userId,
        lectureId,
        completed,
        completedAt: completed ? new Date() : null,
      })
      .onConflictDoUpdate({
        target: [userProgress.userId, userProgress.lectureId],
        set: {
          completed,
          completedAt: completed ? new Date() : null,
        },
      })
      .returning();
    return progress;
  }
}

export const storage = new DatabaseStorage();
